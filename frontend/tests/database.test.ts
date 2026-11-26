import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db/connect";
import {
  User,
  Patient,
  Doctor,
  Department,
  QueueEntry,
  Visit,
  Report,
  Counter,
  AuditLog,
} from "../lib/db/models";

describe("Database & Models Integration Test", () => {
  beforeAll(async () => {
    await connectToDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it("should connect using cached connection pattern", async () => {
    const conn1 = await connectToDatabase();
    const conn2 = await connectToDatabase();
    expect(conn1).toBe(conn2);
    expect(mongoose.connection.readyState).toBe(1); // 1 = connected
  });

  it("should have seeded the admin user and doctors", async () => {
    const admin = await User.findOne({ email: "admin@hospital.test" });
    expect(admin).not.toBeNull();
    expect(admin?.role).toBe("admin");

    const doctorUsers = await User.find({ role: "doctor" });
    expect(doctorUsers.length).toBe(5);

    const doctorProfiles = await Doctor.find({});
    expect(doctorProfiles.length).toBe(5);
  });

  it("should have seeded 20 patients with unique hospital IDs", async () => {
    const patients = await Patient.find({});
    expect(patients.length).toBeGreaterThanOrEqual(20);

    const uniqueHospIds = new Set(patients.map((p) => p.hospitalId));
    expect(uniqueHospIds.size).toBeGreaterThanOrEqual(20);
    expect(patients[0].hospitalId).toMatch(/^HSP-2025-\d{6}$/);
  });

  it("should have seeded 4 active departments", async () => {
    const depts = await Department.find({
      code: { $in: ["CARD", "NEUR", "ORTH", "GENM"] },
      isActive: true,
    });
    expect(depts.length).toBe(4);
    const codes = depts.map((d) => d.code);
    expect(codes).toContain("CARD");
    expect(codes).toContain("NEUR");
    expect(codes).toContain("ORTH");
    expect(codes).toContain("GENM");
  });

  it("should enforce schema validation for QueueEntry priority enum", async () => {
    const cardioDept = await Department.findOne({ code: "CARD" });
    const firstPatient = await Patient.findOne();

    expect(cardioDept).not.toBeNull();
    expect(firstPatient).not.toBeNull();

    // Invalid priority (e.g. 99) should fail validation
    const invalidEntry = new QueueEntry({
      patientId: firstPatient!._id,
      departmentId: cardioDept!._id,
      tokenNumber: 999,
      tokenDate: "2025-10-13",
      priority: 99 as unknown,
      status: "waiting",
    });

    await expect(invalidEntry.validate()).rejects.toThrow();
  });

  it("should have 10 completed visits with prescription details", async () => {
    const visits = await Visit.find({});
    expect(visits.length).toBeGreaterThanOrEqual(10);
    expect(visits[0].prescription.length).toBeGreaterThan(0);
    expect(visits[0].diagnosis).toBeTruthy();
  });

  it("should have 6 diagnostic reports stored", async () => {
    const reports = await Report.find({});
    expect(reports.length).toBeGreaterThanOrEqual(6);
    const reportTypes = reports.map((r) => r.type);
    expect(reportTypes).toContain("ecg");
    expect(reportTypes).toContain("blood");
    expect(reportTypes).toContain("xray");
    expect(reportTypes).toContain("mri");
  });

  it("should have 5 active waiting patients in queues", async () => {
    const waitingEntries = await QueueEntry.find({
      status: "waiting",
      tokenNumber: { $in: [41, 32, 27, 54, 42] },
    });
    expect(waitingEntries.length).toBe(5);
    const priorities = waitingEntries.map((w) => w.priority);
    expect(priorities).toContain(0); // P0 STAT
    expect(priorities).toContain(1); // P1 Urgent
    expect(priorities).toContain(2); // P2 Priority
    expect(priorities).toContain(3); // P3 Routine
  });

  it("should verify atomic counters and audit logs", async () => {
    const counters = await Counter.find({});
    expect(counters.length).toBeGreaterThan(0);

    const auditLogs = await AuditLog.find({});
    expect(auditLogs.length).toBeGreaterThan(0);
    expect(auditLogs[0].action).toBe("SYSTEM_INITIALIZED");
  });
});
