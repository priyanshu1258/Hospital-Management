import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { QueueEntry, Patient, Visit, Report, Doctor } from "@/lib/db/models";
import { requireAuth, requireRole } from "@/lib/auth/rbac";
import { logAccess } from "@/lib/services/auditService";
import {
  handleApiError,
  NotFoundError,
  ValidationError,
  ForbiddenError,
} from "@/lib/utils/errors";
import { z } from "zod";

const updateQueueSchema = z.object({
  priority: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).optional(),
  priorityReason: z.string().optional(),
  status: z.enum(["waiting", "called", "in_consult", "done", "no_show", "abandoned"]).optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ValidationError("Invalid queue entry ID");
    }

    await connectToDatabase();

    const queueEntry = await QueueEntry.findById(id)
      .populate("patientId")
      .populate("departmentId")
      .populate("doctorId");

    if (!queueEntry) {
      throw new NotFoundError("Queue entry not found");
    }

    // Role verification
    if (session.user.role === "patient") {
      const patient = await Patient.findOne({ userId: session.user.id });
      const entryPtId = (queueEntry.patientId as any)?._id || queueEntry.patientId;
      if (!patient || patient._id.toString() !== entryPtId.toString()) {
        throw new ForbiddenError("You are not authorized to view this queue entry");
      }
    }

    const patientId = (queueEntry.patientId as any)?._id || queueEntry.patientId;

    const history = await Visit.find({ patientId })
      .sort({ startedAt: -1 })
      .populate("doctorId", "specialization registrationNo")
      .populate("departmentId", "name code")
      .lean();

    const reports = await Report.find({ patientId })
      .sort({ uploadedAt: -1 })
      .lean();

    return NextResponse.json({
      queueEntry,
      patient: queueEntry.patientId,
      history,
      reports,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("doctor", "admin");
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ValidationError("Invalid queue entry ID");
    }

    const body = await req.json();
    const parsed = updateQueueSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid queue update parameters", parsed.error.format());
    }

    await connectToDatabase();

    const queueEntry = await QueueEntry.findById(id);
    if (!queueEntry) {
      throw new NotFoundError("Queue entry not found");
    }

    const updates: Record<string, unknown> = {};

    if (parsed.data.priority !== undefined) {
      // Only admin can set P0 or P1
      if ((parsed.data.priority === 0 || parsed.data.priority === 1) && session.user.role !== "admin") {
        throw new ForbiddenError("Only clinical administrators can set emergency priority (P0/P1)");
      }
      updates.priority = parsed.data.priority;
      updates.prioritySetBy = new mongoose.Types.ObjectId(session.user.id);
    }

    if (parsed.data.priorityReason !== undefined) {
      updates.priorityReason = parsed.data.priorityReason;
    }

    if (parsed.data.status !== undefined) {
      updates.status = parsed.data.status;
      if (parsed.data.status === "in_consult") {
        updates.startedAt = new Date();
      } else if (parsed.data.status === "no_show" || parsed.data.status === "abandoned") {
        // Free doctor if assigned
        if (queueEntry.doctorId) {
          await Doctor.updateOne(
            { _id: queueEntry.doctorId },
            { $set: { status: "available" }, $unset: { currentQueueEntryId: 1 } }
          );
        }
      }
    }

    const updated = await QueueEntry.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    )
      .populate("patientId")
      .populate("departmentId")
      .populate("doctorId");

    await logAccess(
      session.user.id,
      "QUEUE_UPDATE",
      "QueueEntry",
      id,
      req,
      updates
    );

    return NextResponse.json({ queueEntry: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
