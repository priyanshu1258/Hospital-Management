import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { User, Patient, Doctor, Department, Counter } from "@/lib/db/models";
import { registerSchema } from "@/lib/validators/auth";
import { handleApiError, ConflictError, ValidationError } from "@/lib/utils/errors";
import { rateLimitRegister, getClientIp } from "@/lib/rateLimit";
import { logAccess } from "@/lib/services/auditService";

export async function POST(req: NextRequest) {
  try {
    // 5 per 15 min per IP rate limit
    const clientIp = getClientIp(req.headers);
    await rateLimitRegister(clientIp);

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      throw new ValidationError("Invalid registration details", parsed.error.format());
    }

    const { email, password, name, phone, role } = parsed.data;

    await connectToDatabase();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ConflictError("An account with this email address already exists");
    }

    // Hash password with bcrypt cost 12
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user record
    const user = await User.create({
      email,
      passwordHash,
      name,
      phone,
      role,
    });

    if (role === "patient") {
      const currentYear = new Date().getFullYear();
      const counterKey = `hospital_id_${currentYear}`;

      // Atomic hospital ID generation
      const counter = await Counter.findOneAndUpdate(
        { _id: counterKey },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );

      const seq = counter?.seq || 1;
      const hospitalId = `HSP-${currentYear}-${String(seq).padStart(6, "0")}`;

      await Patient.create({
        userId: user._id,
        hospitalId,
        abhaRef: parsed.data.abhaRef?.trim() || undefined,
        name,
        dob: parsed.data.dob || "1995-01-01",
        gender: (parsed.data.gender || "male").toLowerCase(),
        address: parsed.data.address || "Not specified",
        emergencyContact: parsed.data.emergencyContact || phone,
      });
    } else if (role === "doctor") {
      const { departmentId, specialization, registrationNo } = parsed.data;

      if (!departmentId || !specialization || !registrationNo) {
        // Rollback user creation
        await User.findByIdAndDelete(user._id);
        throw new ValidationError(
          "Doctor registration requires departmentId, specialization, and registrationNo"
        );
      }

      // Department can be an ObjectId, Code, or Name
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
        // Fallback to active department if specific code not found
        departmentDoc =
          (await Department.findOne({ isActive: true })) ||
          (await Department.findOne({}));
      }

      if (!departmentDoc) {
        await User.findByIdAndDelete(user._id);
        throw new ValidationError(`Department '${departmentId}' not found`);
      }

      await Doctor.create({
        userId: user._id,
        departmentId: departmentDoc._id,
        specialization,
        registrationNo,
        avgConsultationMin: departmentDoc.avgConsultationMin || 12,
        status: "available",
      });
    }

    await logAccess(
      user._id,
      "USER_REGISTER",
      "User",
      user._id.toString(),
      req,
      { role: user.role, email: user.email }
    );

    return NextResponse.json(
      {
        userId: user._id.toString(),
        role: user.role,
        message: "Registration successful",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
