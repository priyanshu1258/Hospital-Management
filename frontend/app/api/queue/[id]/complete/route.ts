import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor, QueueEntry, Visit } from "@/lib/db/models";
import { requireRole } from "@/lib/auth/rbac";
import { consultationCompleteSchema } from "@/lib/validators/queue";
import { logAccess } from "@/lib/services/auditService";
import {
  handleApiError,
  NotFoundError,
  ForbiddenError,
  ValidationError,
} from "@/lib/utils/errors";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("doctor");
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ValidationError("Invalid queue entry ID");
    }

    const body = await req.json();
    const parsed = consultationCompleteSchema.safeParse(body);

    if (!parsed.success) {
      throw new ValidationError("Invalid consultation completion data", parsed.error.format());
    }

    await connectToDatabase();

    // Verify doctor
    let doctor = null;
    if (session.user.doctorId) {
      doctor = await Doctor.findById(session.user.doctorId);
    }
    if (!doctor) {
      doctor = await Doctor.findOne({ userId: session.user.id });
    }
    if (!doctor) {
      throw new NotFoundError("Doctor profile not found for authenticated user");
    }

    // Find queue entry
    const queueEntry = await QueueEntry.findById(id);
    if (!queueEntry) {
      throw new NotFoundError("Queue entry not found");
    }

    // Verify ownership
    if (!queueEntry.doctorId || queueEntry.doctorId.toString() !== doctor._id.toString()) {
      throw new ForbiddenError("You can only complete consultations assigned to your account");
    }

    const startedAt = queueEntry.calledAt || queueEntry.startedAt || new Date();
    const endedAt = new Date();
    const durationMin = Math.max(
      1,
      Math.round((endedAt.getTime() - new Date(startedAt).getTime()) / 60000)
    );

    // Create Visit record
    const visit = await Visit.create({
      patientId: queueEntry.patientId,
      doctorId: doctor._id,
      departmentId: queueEntry.departmentId,
      queueEntryId: queueEntry._id,
      complaint: parsed.data.complaint,
      observations: parsed.data.observations || "",
      assessment: parsed.data.assessment || "",
      diagnosis: parsed.data.diagnosis,
      prescription: parsed.data.prescription,
      requestedTests: parsed.data.requestedTests,
      notes: parsed.data.notes || "",
      startedAt,
      endedAt,
      durationMin,
    });

    // Mark QueueEntry as done
    queueEntry.status = "done";
    queueEntry.completedAt = endedAt;
    queueEntry.visitId = visit._id;
    await queueEntry.save();

    // Free doctor status
    await Doctor.updateOne(
      { _id: doctor._id },
      {
        $set: { status: "available" },
        $unset: { currentQueueEntryId: 1 },
      }
    );

    // Audit log
    await logAccess(
      session.user.id,
      "CONSULT_COMPLETE",
      "Visit",
      visit._id.toString(),
      req,
      {
        queueEntryId: queueEntry._id.toString(),
        patientId: queueEntry.patientId.toString(),
        durationMin,
      }
    );

    return NextResponse.json({ visit }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
