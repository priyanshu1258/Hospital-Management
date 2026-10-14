import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { Visit, Patient } from "@/lib/db/models";
import { requireAuth } from "@/lib/auth/rbac";
import { logAccess } from "@/lib/services/auditService";
import { handleApiError, ForbiddenError } from "@/lib/utils/errors";

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    let patientId = searchParams.get("patientId");
    const doctorId = searchParams.get("doctorId");

    if (session.user.role === "patient") {
      const patient = await Patient.findOne({ userId: session.user.id });
      if (!patient || (patientId && patient._id.toString() !== patientId)) {
        throw new ForbiddenError("You may only access your own visit records");
      }
      patientId = patient._id.toString();
    }

    const filter: Record<string, unknown> = {};
    if (patientId && mongoose.Types.ObjectId.isValid(patientId)) {
      filter.patientId = patientId;
    }
    if (doctorId && mongoose.Types.ObjectId.isValid(doctorId)) {
      filter.doctorId = doctorId;
    }

    const visits = await Visit.find(filter)
      .sort({ startedAt: -1 })
      .populate("doctorId", "specialization registrationNo")
      .populate("departmentId", "name code")
      .populate("patientId", "name hospitalId gender dob")
      .lean();

    // Audit log: Patient visit history read
    await logAccess(
      session.user.id,
      "VIEW_RECORD",
      "Visit",
      patientId || (doctorId ? `doctor:${doctorId}` : "bulk"),
      req,
      {
        count: visits.length,
        accessedByRole: session.user.role,
        patientId,
      }
    );

    return NextResponse.json({ visits });
  } catch (error) {
    return handleApiError(error);
  }
}
