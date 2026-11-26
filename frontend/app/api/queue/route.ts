import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { Department, QueueEntry, Patient } from "@/lib/db/models";
import { reapNoShows, getQueueSnapshot } from "@/lib/services/queueEngine";
import { handleApiError, NotFoundError } from "@/lib/utils/errors";
import { auth } from "@/lib/auth/auth";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const deptParam = searchParams.get("dept");
    const patientIdParam = searchParams.get("patientId");

    let session = null;
    try {
      session = await auth();
    } catch {
      // Unauthenticated or test invocation
    }

    // If a specific patient entry is queried or the user is a logged-in patient
    let myEntry = null;
    let targetPatientId = patientIdParam;

    if (!targetPatientId && session?.user?.role === "patient") {
      const patient = await Patient.findOne({ userId: session.user.id });
      if (patient) {
        targetPatientId = patient._id.toString();
      }
    }

    if (targetPatientId && mongoose.Types.ObjectId.isValid(targetPatientId)) {
      myEntry = await QueueEntry.findOne({
        patientId: targetPatientId,
        status: { $in: ["waiting", "called", "in_consult"] },
      })
        .sort({ createdAt: -1 })
        .populate("departmentId")
        .populate("doctorId");

      // Fallback: If not currently active, check for a consultation completed within the last 2 hours
      if (!myEntry) {
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        myEntry = await QueueEntry.findOne({
          patientId: targetPatientId,
          status: "done",
          completedAt: { $gte: twoHoursAgo },
        })
          .sort({ completedAt: -1 })
          .populate("departmentId")
          .populate("doctorId");
      }
    }

    // If department specified
    if (deptParam && deptParam !== "all") {
      let deptDoc = null;
      if (mongoose.Types.ObjectId.isValid(deptParam)) {
        deptDoc = await Department.findById(deptParam);
      } else {
        deptDoc = await Department.findOne({ code: deptParam.toUpperCase() });
      }

      if (!deptDoc) {
        throw new NotFoundError(`Department '${deptParam}' not found`);
      }

      await reapNoShows(deptDoc._id);
      const snapshot = await getQueueSnapshot(deptDoc._id);

      return NextResponse.json({
        department: deptDoc,
        snapshot,
        myEntry,
      });
    }

    // Multi-department or all queues snapshot
    await reapNoShows();
    const departments = await Department.find({ isActive: true });
    const allSnapshots: Record<string, unknown>[] = [];

    for (const dept of departments) {
      const snap = await getQueueSnapshot(dept._id);
      allSnapshots.push({
        department: dept,
        snapshot: snap,
        waitingCount: snap.filter((s: any) => s.entry.status === "waiting").length,
      });
    }

    return NextResponse.json({
      departments: allSnapshots,
      snapshot: allSnapshots.flatMap((s: any) => s.snapshot),
      myEntry,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
