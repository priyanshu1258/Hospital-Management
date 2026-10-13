import mongoose, { Types } from "mongoose";
import { QueueEntry, Doctor, Department, IQueueEntry } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/db/connect";
import { computeScore } from "./queueEngine";

/**
 * Calculates dynamic estimated wait time in minutes for a queue entry.
 * Accounts for:
 * 1. Patients ahead in priority order
 * 2. Active parallel doctors in department
 * 3. Remaining elapsed time for currently consulted patient
 * 4. 10% clinical buffer margin
 */
export async function estimateWait(
  queueEntryId: string | Types.ObjectId
): Promise<number> {
  await connectToDatabase();

  const entry = await QueueEntry.findById(queueEntryId);
  if (!entry) {
    return 0;
  }

  const dept = await Department.findById(entry.departmentId);
  const avgConsultation = dept?.avgConsultationMin ?? 12;

  const waitingAhead = await QueueEntry.find({
    departmentId: entry.departmentId,
    status: "waiting",
    _id: { $ne: entry._id },
  });

  const now = new Date();
  const myScore = computeScore(entry, now);

  const ahead = waitingAhead.filter((e) => computeScore(e, now) > myScore);
  const serviceMinutes = ahead.reduce(
    (sum, e) => sum + (e.estimatedServiceMin ?? avgConsultation),
    0
  );

  const busyDoctor = await Doctor.findOne({
    departmentId: entry.departmentId,
    status: "busy",
  });

  let currentRemaining = 0;
  if (busyDoctor?.currentQueueEntryId) {
    const current = await QueueEntry.findById(busyDoctor.currentQueueEntryId);
    if (current?.startedAt) {
      const elapsed = (now.getTime() - new Date(current.startedAt).getTime()) / 60000;
      currentRemaining = Math.max(0, avgConsultation - elapsed);
    } else {
      currentRemaining = avgConsultation;
    }
  }

  const availableDoctors = await Doctor.countDocuments({
    departmentId: entry.departmentId,
    status: { $in: ["available", "busy"] },
  });

  const parallelFactor = Math.max(1, availableDoctors);
  const estimate = serviceMinutes / parallelFactor + currentRemaining;

  return Math.max(0, Math.round(estimate * 1.1));
}

export default estimateWait;
