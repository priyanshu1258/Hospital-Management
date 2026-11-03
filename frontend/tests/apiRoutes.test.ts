import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db/connect";
import {
  User,
  Patient,
  Doctor,
  Department,
  QueueEntry,
  Visit,
  AuditLog,
} from "../lib/db/models";
import * as authModule from "../lib/auth/auth";
import { MemoryRatelimit } from "../lib/rateLimit";
import { POST as joinQueueHandler } from "../app/api/queue/join/route";
import { GET as getQueueHandler } from "../app/api/queue/route";
import { POST as callNextHandler } from "../app/api/queue/next/route";
import { POST as completeConsultationHandler } from "../app/api/queue/[id]/complete/route";
import { GET as getPatientDetailHandler } from "../app/api/patients/[id]/route";
import { POST as createPatientHandler } from "../app/api/patients/route";
import { POST as createDoctorHandler } from "../app/api/doctors/route";
import { GET as getAnalyticsHandler } from "../app/api/analytics/route";

describe("Phase 6: API Routes & Rate Limiting Integration Tests", () => {
  let adminUser: any;
  let cardioDoctor: any;
  let patientUser: any;
  let patientProfile: any;

  // Isolated test entities so seed records remain pristine
  let apiTestDept: any;
  let apiTestDoctor: any;
  let createdPatientId: string;
  let createdQueueEntryId: string;

  beforeAll(async () => {
    await connectToDatabase();

    adminUser = await User.findOne({ email: "admin@hospital.test" });
    cardioDoctor = await User.findOne({ email: "cardio@hospital.test" });
    patientUser = await User.findOne({ email: "patient1@hospital.test" });
    patientProfile = await Patient.findOne({ userId: patientUser._id });

    // Clean up any stale test department
    await Department.deleteMany({ code: "APIT" });

    apiTestDept = await Department.create({
      name: "API Test OPD",
      code: "APIT",
      description: "Isolated department for route testing",
      avgConsultationMin: 12,
      isActive: true,
    });

    apiTestDoctor = await Doctor.create({
      userId: cardioDoctor._id,
      departmentId: apiTestDept._id,
      specialization: "Clinical Testing",
      registrationNo: "MCI-APIT-9999",
      avgConsultationMin: 12,
      status: "available",
    });
  });

  afterAll(async () => {
    if (apiTestDept) {
      await QueueEntry.deleteMany({ departmentId: apiTestDept._id });
      await Visit.deleteMany({ departmentId: apiTestDept._id });
      await Doctor.deleteOne({ _id: apiTestDoctor._id });
      await Department.deleteOne({ _id: apiTestDept._id });
    }

    if (createdPatientId) {
      await Patient.deleteOne({ _id: createdPatientId });
      await User.deleteOne({
        email: "sureshnarayanan@patient.hospital.test",
      });
      await AuditLog.deleteMany({ resourceId: createdPatientId });
    }

    await mongoose.disconnect();
  });

  describe("Rate Limiting Tests", () => {
    it("should allow up to 5 register attempts and block the 6th with TooManyRequestsError", async () => {
      const testIp = "192.168.1.99";
      const limiter = new MemoryRatelimit(5, 60000);

      for (let i = 0; i < 5; i++) {
        const res = await limiter.limit(`test_reg_${testIp}`);
        expect(res.success).toBe(true);
      }

      const blockedRes = await limiter.limit(`test_reg_${testIp}`);
      expect(blockedRes.success).toBe(false);
      expect(blockedRes.remaining).toBe(0);
    });

    it("should allow up to 10 queue join attempts and block the 11th with TooManyRequestsError", async () => {
      const testUser = "usr_ratelimit_test";
      const limiter = new MemoryRatelimit(10, 60000);

      for (let i = 0; i < 10; i++) {
        const res = await limiter.limit(`test_q_${testUser}`);
        expect(res.success).toBe(true);
      }

      const blockedRes = await limiter.limit(`test_q_${testUser}`);
      expect(blockedRes.success).toBe(false);
    });
  });

  describe("Queue Operations: Join, Snapshot, Next, Complete", () => {
    it("POST /api/queue/join: Patient joins queue; non-admin cannot elevate to P0/P1", async () => {
      const authSpy = vi.spyOn(authModule, "auth");
      authSpy.mockResolvedValue({
        user: {
          id: patientUser._id.toString(),
          name: patientUser.name,
          email: patientUser.email,
          role: "patient",
          patientId: patientProfile._id.toString(),
        },
        expires: "2099-01-01",
      } as any);

      const req = new Request("http://localhost:3000/api/queue/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departmentId: apiTestDept.code,
          type: "walkin",
          priority: 0, // Restricted for patient; defaults to 3
          priorityReason: "Urgent symptom test",
        }),
      });

      const res = await joinQueueHandler(req as any);
      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.queueEntry).toBeTruthy();
      expect(data.queueEntry.tokenNumber).toBeGreaterThan(0);
      expect(data.queueEntry.status).toBe("waiting");
      expect(data.queueEntry.priority).toBe(3);
      expect(typeof data.queueEntry.estimatedWaitMin).toBe("number");

      createdQueueEntryId = data.queueEntry._id;
      authSpy.mockRestore();
    });

    it("GET /api/queue?dept=<id>: Returns real-time snapshot with wait estimates", async () => {
      const req = new Request(
        `http://localhost:3000/api/queue?dept=${apiTestDept.code}`
      );
      const res = await getQueueHandler(req as any);
      expect(res.status).toBe(200);
      const data = await res.json();

      expect(data.department).toBeTruthy();
      expect(Array.isArray(data.snapshot)).toBe(true);
      expect(data.snapshot.length).toBeGreaterThan(0);

      const entry = data.snapshot.find(
        (s: any) => s.entry._id.toString() === createdQueueEntryId
      );
      expect(entry).toBeTruthy();
      expect(entry.position).toBe(1);
    });

    it("POST /api/queue/next: Doctor calls next patient from the queue", async () => {
      const authSpy = vi.spyOn(authModule, "auth");
      authSpy.mockResolvedValue({
        user: {
          id: cardioDoctor._id.toString(),
          name: cardioDoctor.name,
          email: cardioDoctor.email,
          role: "doctor",
          doctorId: apiTestDoctor._id.toString(),
        },
        expires: "2099-01-01",
      } as any);

      const req = new Request("http://localhost:3000/api/queue/next", {
        method: "POST",
      });

      const res = await callNextHandler(req as any);
      expect(res.status).toBe(200);
      const data = await res.json();

      expect(data.queueEntry).toBeTruthy();
      expect(data.queueEntry.status).toBe("called");
      expect(data.queueEntry.doctorId.toString()).toBe(
        apiTestDoctor._id.toString()
      );
      expect(data.patient).toBeTruthy();

      const updatedDoc = await Doctor.findById(apiTestDoctor._id);
      expect(updatedDoc!.status).toBe("busy");
      expect(updatedDoc!.currentQueueEntryId?.toString()).toBe(
        data.queueEntry._id.toString()
      );

      authSpy.mockRestore();
    });

    it("POST /api/queue/[id]/complete: Doctor completes consultation with prescriptions and tests", async () => {
      const activeEntry = await QueueEntry.findOne({
        doctorId: apiTestDoctor._id,
        status: "called",
      });
      expect(activeEntry).not.toBeNull();

      const authSpy = vi.spyOn(authModule, "auth");
      authSpy.mockResolvedValue({
        user: {
          id: cardioDoctor._id.toString(),
          name: cardioDoctor.name,
          email: cardioDoctor.email,
          role: "doctor",
          doctorId: apiTestDoctor._id.toString(),
        },
        expires: "2099-01-01",
      } as any);

      const req = new Request(
        `http://localhost:3000/api/queue/${activeEntry!._id}/complete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            complaint: "Exertional breathlessness for 10 days",
            observations: "BP 130/80 mmHg, Pulse 76 bpm regular",
            assessment: "Stable exertional symptoms",
            diagnosis: "Stable Angina Pectoris",
            prescription: [
              {
                drug: "Aspirin",
                dose: "75mg",
                frequency: "OD",
                duration: "30 days",
                notes: "After breakfast",
              },
            ],
            requestedTests: [
              { name: "12-Lead Electrocardiogram (ECG)", urgency: "Routine" },
            ],
            notes: "Follow up in 2 weeks",
          }),
        }
      );

      const res = await completeConsultationHandler(req as any, {
        params: Promise.resolve({ id: activeEntry!._id.toString() }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.visit).toBeTruthy();
      expect(data.visit.diagnosis).toBe("Stable Angina Pectoris");

      const completedEntry = await QueueEntry.findById(activeEntry!._id);
      expect(completedEntry!.status).toBe("done");

      const freedDoctor = await Doctor.findById(apiTestDoctor._id);
      expect(freedDoctor!.status).toBe("available");
      expect(freedDoctor!.currentQueueEntryId).toBeUndefined();

      authSpy.mockRestore();
    });
  });

  describe("Patient Management & Audit Trail", () => {
    it("POST /api/patients: Clinical staff creates new patient with atomic hospitalId", async () => {
      const authSpy = vi.spyOn(authModule, "auth");
      authSpy.mockResolvedValue({
        user: {
          id: adminUser._id.toString(),
          name: adminUser.name,
          email: adminUser.email,
          role: "admin",
        },
        expires: "2099-01-01",
      } as any);

      const req = new Request("http://localhost:3000/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Suresh Narayanan",
          phone: "+91 94455 66778",
          dob: "1980-11-22",
          gender: "male",
          address: "12 Indira Nagar, Chennai",
          emergencyContact: "+91 94455 66779",
          abhaRef: "91-4455-6677-8899",
        }),
      });

      const res = await createPatientHandler(req as any);
      expect(res.status).toBe(201);
      const data = await res.json();

      expect(data.patient).toBeTruthy();
      expect(data.patient.hospitalId).toMatch(/^HSP-\d{4}-\d{6}$/);
      expect(data.patient.name).toBe("Suresh Narayanan");

      createdPatientId = data.patient._id;
      authSpy.mockRestore();
    });

    it("POST /api/doctors: Admin enrolls new physician and stores in database", async () => {
      const authSpy = vi.spyOn(authModule, "auth");
      authSpy.mockResolvedValue({
        user: {
          id: adminUser._id.toString(),
          name: adminUser.name,
          email: adminUser.email,
          role: "admin",
        },
        expires: "2099-01-01",
      } as any);

      const testDocEmail = "dr.vitest.test@hospital.test";
      await User.deleteOne({ email: testDocEmail });
      await Doctor.deleteOne({ registrationNo: "MCI-TEST-999" });

      const req = new Request("http://localhost:3000/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Dr. Vitest Specialist",
          email: testDocEmail,
          phone: "9876543210",
          password: "Doctor@123",
          departmentId: apiTestDept._id.toString(),
          specialization: "Clinical Testing",
          registrationNo: "MCI-TEST-999",
          avgConsultationMin: 15,
        }),
      });

      const res = await createDoctorHandler(req as any);
      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.doctor).toBeTruthy();
      expect(data.doctor.registrationNo).toBe("MCI-TEST-999");

      // Verify in MongoDB
      const saved = await Doctor.findOne({ registrationNo: "MCI-TEST-999" });
      expect(saved).not.toBeNull();

      // Clean up
      await Doctor.deleteOne({ _id: data.doctor._id });
      await User.deleteOne({ email: testDocEmail });
      authSpy.mockRestore();
    });

    it("GET /api/patients/[id]: Access logs audit entry; unauthorized patient is forbidden", async () => {
      const authSpy = vi.spyOn(authModule, "auth");

      authSpy.mockResolvedValue({
        user: {
          id: cardioDoctor._id.toString(),
          name: cardioDoctor.name,
          email: cardioDoctor.email,
          role: "doctor",
          doctorId: apiTestDoctor._id.toString(),
        },
        expires: "2099-01-01",
      } as any);

      const docReq = new Request(
        `http://localhost:3000/api/patients/${createdPatientId}`
      );
      const docRes = await getPatientDetailHandler(docReq as any, {
        params: Promise.resolve({ id: createdPatientId }),
      });
      expect(docRes.status).toBe(200);

      const auditEntry = await AuditLog.findOne({
        action: "VIEW_RECORD",
        resourceType: "Patient",
        resourceId: createdPatientId,
        userId: cardioDoctor._id,
      });
      expect(auditEntry).not.toBeNull();

      // Unauthorized patient test
      authSpy.mockResolvedValue({
        user: {
          id: patientUser._id.toString(),
          name: patientUser.name,
          email: patientUser.email,
          role: "patient",
          patientId: patientProfile._id.toString(),
        },
        expires: "2099-01-01",
      } as any);

      const patientReq = new Request(
        `http://localhost:3000/api/patients/${createdPatientId}`
      );
      const patientRes = await getPatientDetailHandler(patientReq as any, {
        params: Promise.resolve({ id: createdPatientId }),
      });
      expect(patientRes.status).toBe(403);

      authSpy.mockRestore();
    });
  });

  describe("Admin Analytics Aggregations", () => {
    it("GET /api/analytics: Generates peak hours, workloads, wait times, and comparisons", async () => {
      const authSpy = vi.spyOn(authModule, "auth");
      authSpy.mockResolvedValue({
        user: {
          id: adminUser._id.toString(),
          name: adminUser.name,
          email: adminUser.email,
          role: "admin",
        },
        expires: "2099-01-01",
      } as any);

      const req = new Request("http://localhost:3000/api/analytics");
      const res = await getAnalyticsHandler(req as any);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.summary).toBeTruthy();
      expect(Array.isArray(data.peakHours)).toBe(true);
      expect(Array.isArray(data.deptWorkload)).toBe(true);
      expect(Array.isArray(data.doctorUtilization)).toBe(true);

      authSpy.mockRestore();
    });
  });
});
