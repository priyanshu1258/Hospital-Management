import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor, Patient, Visit } from "@/lib/db/models";
import { requireRole } from "@/lib/auth/rbac";
import { pullNext } from "@/lib/services/doctorAssigner";
import { logAccess } from "@/lib/services/auditService";
import { handleApiError, NotFoundError } from "@/lib/utils/errors";

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("doctor");

    await connectToDatabase();

    let doctorId = session.user.doctorId;
    if (!doctorId) {
      const doctor = await Doctor.findOne({ userId: session.user.id });
      if (!doctor) {
        throw new NotFoundError("Doctor profile not found for the authenticated user");
      }
      doctorId = doctor._id.toString();
    }

    const claimed = await pullNext(doctorId);

    if (!claimed) {
      return NextResponse.json({
        queueEntry: null,
        patient: null,
        history: [],
        message: "No patients currently waiting in queue",
      });
    }

    const patient = await Patient.findById(claimed.patientId);
    const history = await Visit.find({ patientId: claimed.patientId })
      .sort({ startedAt: -1 })
      .populate("doctorId", "specialization registrationNo")
      .populate("departmentId", "name code")
      .lean();

    // Audit log
    await logAccess(
      session.user.id,
      "DOCTOR_CALL_NEXT",
      "QueueEntry",
      claimed._id.toString(),
      req,
      {
        tokenNumber: claimed.tokenNumber,
        patientId: claimed.patientId.toString(),
      }
    );

    return NextResponse.json({
      queueEntry: claimed,
      patient,
      history,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
