import mongoose, { Types } from "mongoose";
import { Doctor, QueueEntry, IQueueEntry } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/db/connect";
import { getNextPatient } from "./queueEngine";
import { ConflictError, NotFoundError } from "@/lib/utils/errors";

/**
 * Atomically claims the next highest-scoring patient in the queue for a doctor.
 * Employs optimistic concurrency version check to prevent race conditions.
 */
export async function pullNext(
  doctorId: string | Types.ObjectId
): Promise<IQueueEntry | null> {
  await connectToDatabase();

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw new NotFoundError("Doctor record not found");
  }

  if (doctor.status !== "available") {
    throw new ConflictError(
      `Doctor is currently in '${doctor.status}' state and cannot pull next patient`
    );
  }

  const next = await getNextPatient(doctor.departmentId);
  if (!next) {
    return null;
  }

  // Atomic claim using optimistic locking on entry version and status
  const claimed = await QueueEntry.findOneAndUpdate(
    {
      _id: next._id,
      status: "waiting",
      version: next.version,
    },
    {
      $set: {
        status: "called",
        doctorId: doctor._id,
        calledAt: new Date(),
      },
      $inc: { version: 1 },
    },
    { new: true }
  );

  if (!claimed) {
    throw new ConflictError(
      "Patient queue entry was already claimed by another provider"
    );
  }

  // Mark doctor as busy with active assignment
  await Doctor.updateOne(
    { _id: doctor._id },
    {
      $set: {
        status: "busy",
        currentQueueEntryId: claimed._id,
        lastAssignedAt: new Date(),
      },
    }
  );

  return claimed;
}

export default pullNext;
