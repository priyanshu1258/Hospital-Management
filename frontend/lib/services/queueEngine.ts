import mongoose, { Types } from "mongoose";
import { QueueEntry, Doctor, Department, IQueueEntry } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/db/connect";
import { estimateWait } from "./waitEstimator";

export interface ScoreableQueueEntry {
  _id?: string | Types.ObjectId;
  priority: number;
  enqueuedAt: Date | string | number;
  type?: string;
  estimatedServiceMin?: number;
}

/**
 * Computes triage queue priority score.
 * Formula:
 * 100 * (4 - priority)       // priority term (P0=400, P1=300, P2=200, P3=100)
 * + agingRate * agingMin     // aging fairness (2.05 pts/min ensures P3 waiting 100m outranks fresh P1)
 * + 5 * (isAppointment ? 1 : 0) // appointment fairness edge
 * - 2 * (serviceMin / 60)    // quick consult reward
 */
export function computeScore(
  entry: ScoreableQueueEntry,
  now: Date = new Date(),
  agingRate: number = 2.05
): number {
  const priorityScore = 100 * (4 - entry.priority);
  const enqueueTime = new Date(entry.enqueuedAt).getTime();
  const agingMinutes = Math.max(0, (now.getTime() - enqueueTime) / 60000);
  const agingScore = agingRate * agingMinutes;
  const appointmentScore = 5 * (entry.type === "appointment" ? 1 : 0);
  const estimatedMin = entry.estimatedServiceMin ?? 12;
  const servicePenalty = 2 * (estimatedMin / 60);

  return priorityScore + agingScore + appointmentScore - servicePenalty;
}

/**
 * Finds entries with status 'called' where (now - calledAt) > 5 min,
 * marks them as 'no_show', and frees their assigned doctors.
 */
export async function reapNoShows(
  departmentId?: string | Types.ObjectId
): Promise<number> {
  await connectToDatabase();

  const now = new Date();
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

  const query: Record<string, unknown> = {
    status: "called",
    calledAt: { $lt: fiveMinutesAgo },
  };

  if (departmentId) {
    query.departmentId = departmentId;
  }

  const expiredEntries = await QueueEntry.find(query);
  if (expiredEntries.length === 0) {
    return 0;
  }

  const expiredIds = expiredEntries.map((e) => e._id);

  // Mark entries as 'no_show'
  await QueueEntry.updateMany(
    { _id: { $in: expiredIds } },
    { $set: { status: "no_show" } }
  );

  // Free assigned doctors
  await Doctor.updateMany(
    { currentQueueEntryId: { $in: expiredIds } },
    {
      $set: { status: "available" },
      $unset: { currentQueueEntryId: 1 },
    }
  );

  return expiredEntries.length;
}

/**
 * Reaps no-shows first, fetches waiting entries for department,
 * ranks by computeScore descending, and returns the top entry or null.
 */
export async function getNextPatient(
  departmentId: string | Types.ObjectId
): Promise<IQueueEntry | null> {
  await connectToDatabase();

  await reapNoShows(departmentId);

  const waitingEntries = await QueueEntry.find({
    departmentId,
    status: "waiting",
  });

  if (waitingEntries.length === 0) {
    return null;
  }

  const now = new Date();
  const ranked = waitingEntries
    .map((entry) => ({
      entry,
      score: computeScore(entry, now),
    }))
    .sort((a, b) => b.score - a.score);

  return ranked[0].entry;
}

export interface QueueSnapshotItem {
  position: number;
  entry: IQueueEntry;
  score: number;
  estimatedWaitMin: number;
}

/**
 * Reaps no-shows, fetches waiting entries, sorts by score desc,
 * assigns 1-indexed queue positions and calculates dynamic wait estimates.
 */
export async function getQueueSnapshot(
  departmentId: string | Types.ObjectId
): Promise<QueueSnapshotItem[]> {
  await connectToDatabase();

  await reapNoShows(departmentId);

  // Fetch active (called or in consultation) entries
  const activeEntries = await QueueEntry.find({
    departmentId,
    status: { $in: ["called", "in_consult"] },
  })
    .populate("patientId")
    .populate("departmentId")
    .populate("doctorId");

  // Fetch waiting entries
  const waitingEntries = await QueueEntry.find({
    departmentId,
    status: "waiting",
  })
    .populate("patientId")
    .populate("departmentId")
    .populate("doctorId");

  if (activeEntries.length === 0 && waitingEntries.length === 0) {
    return [];
  }

  const now = new Date();
  const snapshot: QueueSnapshotItem[] = [];

  // Active entries are at the top (currently in chamber / called)
  for (const active of activeEntries) {
    snapshot.push({
      position: 0,
      entry: active,
      score: Math.round(computeScore(active, now) * 100) / 100,
      estimatedWaitMin: 0,
    });
  }

  // Waiting entries sorted by triage priority & aging score descending
  const scoredList = waitingEntries
    .map((entry) => ({
      entry,
      score: computeScore(entry, now),
    }))
    .sort((a, b) => b.score - a.score);

  for (let i = 0; i < scoredList.length; i++) {
    const item = scoredList[i];
    const waitEst = await estimateWait(item.entry._id as Types.ObjectId);
    snapshot.push({
      position: i + 1,
      entry: item.entry,
      score: Math.round(item.score * 100) / 100,
      estimatedWaitMin: waitEst,
    });
  }

  return snapshot;
}
