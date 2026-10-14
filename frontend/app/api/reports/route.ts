import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { Report, Patient, ReportType } from "@/lib/db/models";
import { requireAuth, requireRole } from "@/lib/auth/rbac";
import { uploadReport, FileInput } from "@/lib/services/reportService";
import { logAccess } from "@/lib/services/auditService";
import {
  handleApiError,
  ValidationError,
  ForbiddenError,
  NotFoundError,
} from "@/lib/utils/errors";

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    let patientId = searchParams.get("patientId");
    const type = searchParams.get("type");

    if (!patientId && session.user.role === "patient") {
      const patient = await Patient.findOne({ userId: session.user.id });
      if (patient) {
        patientId = patient._id.toString();
      }
    }

    if (session.user.role === "patient") {
      const patient = await Patient.findOne({ userId: session.user.id });
      if (!patient || (patientId && patient._id.toString() !== patientId)) {
        throw new ForbiddenError("You may only view your own medical reports");
      }
      patientId = patient._id.toString();
    }

    const filter: Record<string, unknown> = {};
    if (patientId && mongoose.Types.ObjectId.isValid(patientId)) {
      filter.patientId = patientId;
    }
    if (type && type !== "all") {
      filter.type = type;
    }

    const reports = await Report.find(filter)
      .sort({ uploadedAt: -1 })
      .populate("uploadedBy", "name email role")
      .lean();

    // Audit log: Report records read
    await logAccess(
      session.user.id,
      "VIEW_RECORD",
      "Report",
      patientId || "bulk",
      req,
      {
        count: reports.length,
        type: type || "all",
        accessedByRole: session.user.role,
      }
    );

    return NextResponse.json({ reports });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("doctor", "admin");

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      throw new ValidationError("Diagnostic report file is required");
    }

    const patientId = formData.get("patientId") as string | null;
    const title = formData.get("title") as string | null;
    const type = (formData.get("type") as string | null) || "other";
    const visitId = formData.get("visitId") as string | null;
    const departmentId = formData.get("departmentId") as string | null;
    const labName = formData.get("labName") as string | null;
    const testDate = formData.get("testDate") as string | null;

    if (!patientId || !title) {
      throw new ValidationError("patientId and title are required fields");
    }

    await connectToDatabase();

    const patient = await Patient.findById(patientId);
    if (!patient) {
      throw new NotFoundError("Target patient does not exist");
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const fileInput: FileInput = {
      buffer,
      mimetype: file.type || "application/octet-stream",
      size: file.size,
      originalname: file.name,
    };

    const report = await uploadReport(fileInput, {
      patientId,
      visitId: visitId || undefined,
      departmentId: departmentId || undefined,
      type: type as ReportType,
      title,
      uploadedBy: session.user.id,
      labName: labName || undefined,
      testDate: testDate || undefined,
    });

    // Audit log
    await logAccess(
      session.user.id,
      "REPORT_UPLOAD",
      "Report",
      report._id.toString(),
      req,
      {
        patientId,
        title,
        type,
        sizeBytes: file.size,
      }
    );

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
