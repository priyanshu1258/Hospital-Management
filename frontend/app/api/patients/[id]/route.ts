import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { Patient, Visit, Report } from "@/lib/db/models";
import { requireAuth } from "@/lib/auth/rbac";
import { logAccess } from "@/lib/services/auditService";
import {
  handleApiError,
  NotFoundError,
  ForbiddenError,
  ValidationError,
} from "@/lib/utils/errors";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;

    if (!id || typeof id !== "string") {
      throw new ValidationError("Valid patient ID is required");
    }

    await connectToDatabase();

    let patient = null;

    if (id === "me") {
      if (session.user.patientId) {
        patient = await Patient.findById(session.user.patientId);
      }
      if (!patient) {
        patient = await Patient.findOne({ userId: session.user.id });
      }
    } else if (mongoose.Types.ObjectId.isValid(id)) {
      patient = await Patient.findById(id);
    } else {
      patient = await Patient.findOne({ hospitalId: id.toUpperCase() });
    }

    if (!patient) {
      throw new NotFoundError("Patient record not found");
    }

    // Role-based access control
    const role = session.user.role;
    const isOwner =
      patient.userId?.toString() === session.user.id ||
      patient._id.toString() === session.user.patientId;

    if (role === "patient" && !isOwner) {
      throw new ForbiddenError("You are not authorized to view this patient's medical records");
    }

    // Fetch chronological visits
    const visits = await Visit.find({ patientId: patient._id })
      .sort({ startedAt: -1 })
      .populate("doctorId", "specialization registrationNo")
      .populate("departmentId", "name code")
      .lean();

    // Fetch chronological reports
    const reports = await Report.find({ patientId: patient._id })
      .sort({ uploadedAt: -1 })
      .lean();

    // Audit log: Every patient record view must be recorded
    await logAccess(
      session.user.id,
      "VIEW_RECORD",
      "Patient",
      patient._id.toString(),
      req,
      { hospitalId: patient.hospitalId, accessedByRole: role }
    );

    return NextResponse.json({
      patient,
      visits,
      reports,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
