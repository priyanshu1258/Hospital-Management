import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { User, Doctor, Department } from "@/lib/db/models";
import { requireRole } from "@/lib/auth/rbac";
import { logAccess } from "@/lib/services/auditService";
import { handleApiError, ValidationError, ConflictError } from "@/lib/utils/errors";
import { createDoctorSchema } from "@/lib/validators/auth";
import { z } from "zod";

const updateDoctorStatusSchema = z.object({
  doctorId: z.string().min(1),
  status: z.enum(["available", "busy", "offline"]).optional(),
  avgConsultationMin: z.coerce.number().min(5).max(120).optional(),
});

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const departmentId = searchParams.get("departmentId");
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (departmentId) filter.departmentId = departmentId;
    if (status) filter.status = status;

    const doctors = await Doctor.find(filter)
      .populate("userId", "name email phone")
      .populate("departmentId", "name code avgConsultationMin")
      .lean();

    return NextResponse.json({ doctors });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireRole("doctor", "admin");
    const body = await req.json();
    const parsed = updateDoctorStatusSchema.safeParse(body);

    if (!parsed.success) {
      throw new ValidationError("Invalid doctor update data", parsed.error.format());
    }

    await connectToDatabase();

    const updateFields: Record<string, unknown> = {};
    if (parsed.data.status) updateFields.status = parsed.data.status;
    if (parsed.data.avgConsultationMin) updateFields.avgConsultationMin = parsed.data.avgConsultationMin;

    const doctor = await Doctor.findByIdAndUpdate(
      parsed.data.doctorId,
      { $set: updateFields },
      { new: true }
    );

    if (!doctor) {
      throw new ValidationError("Doctor record not found");
    }

    await logAccess(
      session.user.id,
      "DOCTOR_UPDATE",
      "Doctor",
      doctor._id.toString(),
      req,
      updateFields
    );

    return NextResponse.json({ doctor });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("admin");
    const body = await req.json();
    const parsed = createDoctorSchema.safeParse(body);

    if (!parsed.success) {
      throw new ValidationError("Invalid doctor creation details", parsed.error.format());
    }

    await connectToDatabase();

    const {
      name,
      email,
      phone,
      password,
      departmentId,
      specialization,
      registrationNo,
      avgConsultationMin,
    } = parsed.data;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ConflictError("An account with this email address already exists");
    }

    // Resolve Department (by ID, Code, or Name)
    let departmentDoc = null;
    if (mongoose.Types.ObjectId.isValid(departmentId)) {
      departmentDoc = await Department.findById(departmentId);
    }
    if (!departmentDoc) {
      departmentDoc = await Department.findOne({
        $or: [
          { code: departmentId.toUpperCase() },
          { name: { $regex: new RegExp(`^${departmentId}$`, "i") } },
        ],
      });
    }
    if (!departmentDoc) {
      departmentDoc =
        (await Department.findOne({ isActive: true })) ||
        (await Department.findOne({}));
    }

    if (!departmentDoc) {
      throw new ValidationError(`Department '${departmentId}' not found`);
    }

    const passwordHash = await bcrypt.hash(password || "Doctor@123", 12);
    const user = await User.create({
      email,
      passwordHash,
      name,
      phone,
      role: "doctor",
    });

    const doctor = await Doctor.create({
      userId: user._id,
      departmentId: departmentDoc._id,
      specialization,
      registrationNo,
      avgConsultationMin:
        avgConsultationMin || departmentDoc.avgConsultationMin || 12,
      status: "available",
    });

    await logAccess(
      session.user.id,
      "DOCTOR_CREATE",
      "Doctor",
      doctor._id.toString(),
      req,
      { doctorId: doctor._id, name, department: departmentDoc.name, specialization }
    );

    const populatedDoctor = await Doctor.findById(doctor._id)
      .populate("userId", "name email phone")
      .populate("departmentId", "name code avgConsultationMin")
      .lean();

    return NextResponse.json({ doctor: populatedDoctor }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

