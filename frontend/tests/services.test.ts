import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db/connect";
import { pullNext } from "../lib/services/doctorAssigner";
import { uploadReport } from "../lib/services/reportService";
import { logAccess } from "../lib/services/auditService";
import {
  Department,
  Doctor,
  QueueEntry,
  Patient,
  User,
  Report,
  AuditLog,
} from "../lib/db/models";

describe("Doctor Assigner, Report Service, & Audit Service Tests", () => {
  beforeAll(async () => {
    await connectToDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it("pullNext atomically claims next patient and sets doctor busy", async () => {
    const pullDept = await Department.create({
      name: "Pull Test Department",
      code: "PULL",
      description: "Isolated department for pullNext test",
      avgConsultationMin: 12,
      isActive: true,
    });

    const docUser = await User.findOne({ role: "doctor" });
    const doctor = await Doctor.create({
      userId: docUser!._id,
      departmentId: pullDept._id,
      specialization: "Testing",
      registrationNo: "MCI-TEST-PULL",
      avgConsultationMin: 12,
      status: "available",
    });

    const patient = (await Patient.findOne())!;

    // Create a high-priority waiting patient entry in pullDept
    const testEntry = await QueueEntry.create({
      patientId: patient._id,
      departmentId: pullDept._id,
      tokenNumber: 995,
      tokenDate: "2029-01-01",
      priority: 0, // STAT
      type: "walkin",
      status: "waiting",
      enqueuedAt: new Date(),
      estimatedServiceMin: 12,
      version: 0,
    });

    const claimed = await pullNext(doctor._id);
    expect(claimed).not.toBeNull();
    expect(claimed!._id.toString()).toBe(testEntry._id.toString());
    expect(claimed!.status).toBe("called");
    expect(claimed!.doctorId?.toString()).toBe(doctor._id.toString());
    expect(claimed!.version).toBe(1);

    // Verify doctor status is now 'busy'
    const updatedDoctor = await Doctor.findById(doctor._id);
    expect(updatedDoctor?.status).toBe("busy");
    expect(updatedDoctor?.currentQueueEntryId?.toString()).toBe(testEntry._id.toString());

    // Calling pullNext while doctor is busy must throw ConflictError
    await expect(pullNext(doctor._id)).rejects.toThrow("busy");

    // Clean up
    await QueueEntry.deleteOne({ _id: testEntry._id });
    await Doctor.deleteOne({ _id: doctor._id });
    await Department.deleteOne({ _id: pullDept._id });
  });

  it("uploadReport rejects DICOM files and oversized files (>10MB)", async () => {
    const patient = await Patient.findOne();
    const adminUser = await User.findOne({ role: "admin" });

    // Test 1: Reject DICOM
    const dicomFile = {
      buffer: Buffer.from("DICOM FILE HEADER DATA"),
      mimetype: "application/dicom",
      size: 5000,
      originalname: "scan.dcm",
    };

    await expect(
      uploadReport(dicomFile, {
        patientId: patient!._id,
        type: "other",
        title: "CT Chest DICOM",
        uploadedBy: adminUser!._id,
      })
    ).rejects.toThrow("DICOM files are strictly not permitted");

    // Test 2: Reject oversized file (>10MB)
    const oversizedFile = {
      buffer: Buffer.alloc(11 * 1024 * 1024), // 11MB
      mimetype: "application/pdf",
      size: 11 * 1024 * 1024,
      originalname: "large_report.pdf",
    };

    await expect(
      uploadReport(oversizedFile, {
        patientId: patient!._id,
        type: "pdf",
        title: "Large Report",
        uploadedBy: adminUser!._id,
      })
    ).rejects.toThrow("exceeds the 10MB limit");

    // Test 3: Accept valid PDF report
    const validPdfFile = {
      buffer: Buffer.from("%PDF-1.4 sample pdf content"),
      mimetype: "application/pdf",
      size: 1024,
      originalname: "echocardiogram.pdf",
    };

    const createdReport = await uploadReport(validPdfFile, {
      patientId: patient!._id,
      type: "ecg",
      title: "Echocardiogram Diagnostic Summary",
      uploadedBy: adminUser!._id,
      labName: "Clinical Cardiology Lab",
    });

    expect(createdReport).not.toBeNull();
    expect(createdReport.title).toBe("Echocardiogram Diagnostic Summary");
    expect(createdReport.fileUrl).toBeTruthy();

    // Clean up
    await Report.deleteOne({ _id: createdReport._id });
  });

  it("logAccess records user actions and client details in AuditLog", async () => {
    const adminUser = await User.findOne({ role: "admin" });

    const auditEntry = await logAccess(
      adminUser!._id,
      "VIEW_PATIENT_CHART",
      "Patient",
      "P-12345",
      {
        headers: {
          "x-forwarded-for": "203.0.113.195",
          "user-agent": "MediQueue Clinical Client/3.0",
        },
      },
      { department: "Cardiology" }
    );

    expect(auditEntry).not.toBeNull();
    expect(auditEntry.action).toBe("VIEW_PATIENT_CHART");
    expect(auditEntry.ip).toBe("203.0.113.195");
    expect(auditEntry.userAgent).toBe("MediQueue Clinical Client/3.0");

    // Clean up
    await AuditLog.deleteOne({ _id: auditEntry._id });
  });
});
