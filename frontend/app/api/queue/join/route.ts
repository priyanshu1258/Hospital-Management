import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { format } from "date-fns";
import { connectToDatabase } from "@/lib/db/connect";
import { QueueEntry, Department, Patient } from "@/lib/db/models";
import { requireAuth } from "@/lib/auth/rbac";
import { queueJoinSchema } from "@/lib/validators/queue";
import { generateToken } from "@/lib/services/tokenService";
import { estimateWait } from "@/lib/services/waitEstimator";
import { logAccess } from "@/lib/services/auditService";
import { rateLimitQueueJoin } from "@/lib/rateLimit";
import {
  handleApiError,
  ValidationError,
  NotFoundError,
  ForbiddenError,
} from "@/lib/utils/errors";

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();

    // Rate limiting: 10 per minute per user
    await rateLimitQueueJoin(session.user.id);

    const body = await req.json();
    const parsed = queueJoinSchema.safeParse(body);

    if (!parsed.success) {
      throw new ValidationError("Invalid queue join request", parsed.error.format());
    }

    await connectToDatabase();

    // Determine target patient
    let targetPatientId: mongoose.Types.ObjectId;

    if (session.user.role === "patient") {
      const patient = await Patient.findOne({ userId: session.user.id });
      if (!patient) {
        throw new NotFoundError("Patient profile not found for the logged-in user");
      }
      targetPatientId = patient._id;
    } else if (session.user.role === "admin" || session.user.role === "doctor") {
      if (!parsed.data.patientId) {
        throw new ValidationError("Staff members must specify a target patientId");
      }
      const patient = await Patient.findById(parsed.data.patientId);
      if (!patient) {
        throw new NotFoundError("Specified patient not found");
      }
      targetPatientId = patient._id;
    } else {
      throw new ForbiddenError("Only registered patients or clinical staff can join the queue");
    }

    // Resolve department
    let departmentDoc = null;
    if (mongoose.Types.ObjectId.isValid(parsed.data.departmentId)) {
      departmentDoc = await Department.findById(parsed.data.departmentId);
    } else {
      departmentDoc = await Department.findOne({
        code: parsed.data.departmentId.toUpperCase(),
      });
    }

    if (!departmentDoc || !departmentDoc.isActive) {
      throw new NotFoundError("Department not found or currently inactive");
    }

    // Priority policy: ONLY admin can set priority 0 or 1; otherwise default to 2 or 3
    const isAdmin = session.user.role === "admin";
    let priority: number;

    if (isAdmin && typeof parsed.data.priority === "number") {
      priority = parsed.data.priority;
    } else {
      // Non-admins cannot set high urgency (P0/P1)
      if (parsed.data.priority === 0 || parsed.data.priority === 1 || parsed.data.priority === undefined) {
        priority = parsed.data.type === "appointment" ? 2 : 3;
      } else {
        priority = parsed.data.priority;
      }
    }

    const todayStr = format(new Date(), "yyyy-MM-dd");
    const tokenNumber = await generateToken(departmentDoc._id, todayStr);

    const queueEntry = await QueueEntry.create({
      patientId: targetPatientId,
      departmentId: departmentDoc._id,
      tokenNumber,
      tokenDate: todayStr,
      priority,
      priorityReason: parsed.data.priorityReason?.trim() || undefined,
      prioritySetBy: isAdmin ? new mongoose.Types.ObjectId(session.user.id) : undefined,
      type: parsed.data.type,
      arrivalTime: new Date(),
      enqueuedAt: new Date(),
      status: "waiting",
      estimatedServiceMin: departmentDoc.avgConsultationMin || 12,
      version: 0,
    });

    // Compute dynamic wait estimate after entry creation
    const estimatedWaitMin = await estimateWait(queueEntry._id);
    queueEntry.estimatedWaitMin = estimatedWaitMin;
    await queueEntry.save();

    // Audit log
    await logAccess(
      session.user.id,
      "QUEUE_JOIN",
      "QueueEntry",
      queueEntry._id.toString(),
      req,
      {
        tokenNumber,
        departmentCode: departmentDoc.code,
        priority,
        type: parsed.data.type,
      }
    );

    return NextResponse.json({ queueEntry }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
