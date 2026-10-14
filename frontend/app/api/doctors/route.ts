import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/lib/db/models";
import { requireRole } from "@/lib/auth/rbac";
import { logAccess } from "@/lib/services/auditService";
import { handleApiError, ValidationError } from "@/lib/utils/errors";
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
