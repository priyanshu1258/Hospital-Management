import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor, QueueEntry, Visit } from "@/lib/db/models";
import { requireRole } from "@/lib/auth/rbac";
import { handleApiError, NotFoundError } from "@/lib/utils/errors";

export async function GET(req: NextRequest) {
  try {
    const session = await requireRole("doctor");

    await connectToDatabase();

    let doctor = null;
    if (session.user.doctorId) {
      doctor = await Doctor.findById(session.user.doctorId)
        .populate("userId", "name email phone")
        .populate("departmentId", "name code avgConsultationMin");
    }
    if (!doctor) {
      doctor = await Doctor.findOne({ userId: session.user.id })
        .populate("userId", "name email phone")
        .populate("departmentId", "name code avgConsultationMin");
    }

    if (!doctor) {
      throw new NotFoundError("Doctor profile not found for authenticated user");
    }

    // Active consultation / called patient
    const activeQueueEntry = await QueueEntry.findOne({
      doctorId: doctor._id,
      status: { $in: ["called", "in_consult"] },
    })
      .populate("patientId")
      .populate("departmentId");

    // Today's statistics
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const visitsCompletedToday = await Visit.countDocuments({
      doctorId: doctor._id,
      startedAt: { $gte: startOfToday },
    });

    const waitingInDept = await QueueEntry.countDocuments({
      departmentId: (doctor.departmentId as any)?._id || doctor.departmentId,
      status: "waiting",
    });

    return NextResponse.json({
      doctor,
      activeQueueEntry,
      todayStats: {
        visitsCompleted: visitsCompletedToday,
        waitingInDept,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
