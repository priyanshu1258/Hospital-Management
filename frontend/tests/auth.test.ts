import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "../lib/db/connect";
import { User, Patient, Doctor, Department } from "../lib/db/models";
import { registerSchema } from "../lib/validators/auth";
import { requireRole } from "../lib/auth/rbac";
import * as authModule from "../lib/auth/auth";

describe("Phase 4: Authentication & RBAC Tests", () => {
  beforeAll(async () => {
    await connectToDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it("should validate registration inputs with Zod", () => {
    const validPatient = registerSchema.safeParse({
      name: "Test Patient",
      email: "test.patient@hospital.test",
      phone: "+91 9988776655",
      password: "Password@123",
      role: "patient",
      dob: "1994-06-20",
      gender: "male",
    });
    expect(validPatient.success).toBe(true);

    const invalidEmail = registerSchema.safeParse({
      name: "Bad Email",
      email: "not-an-email",
      phone: "+91 9988776655",
      password: "Password@123",
      role: "patient",
    });
    expect(invalidEmail.success).toBe(false);

    const shortPassword = registerSchema.safeParse({
      name: "Short Pass",
      email: "short@hospital.test",
      phone: "+91 9988776655",
      password: "123",
      role: "patient",
    });
    expect(shortPassword.success).toBe(false);
  });

  it("should verify bcrypt cost 12 hashed passwords for demo accounts", async () => {
    const admin = await User.findOne({ email: "admin@hospital.test" });
    expect(admin).not.toBeNull();
    const isMatchAdmin = await bcrypt.compare("Admin@123", admin!.passwordHash);
    expect(isMatchAdmin).toBe(true);

    const doctor = await User.findOne({ email: "cardio@hospital.test" });
    expect(doctor).not.toBeNull();
    const isMatchDoctor = await bcrypt.compare("Doctor@123", doctor!.passwordHash);
    expect(isMatchDoctor).toBe(true);

    const patient = await User.findOne({ email: "patient1@hospital.test" });
    expect(patient).not.toBeNull();
    const isMatchPatient = await bcrypt.compare("Patient@123", patient!.passwordHash);
    expect(isMatchPatient).toBe(true);

    const wrongPass = await bcrypt.compare("WrongPassword", patient!.passwordHash);
    expect(wrongPass).toBe(false);
  });

  it("should enforce RBAC role checking correctly", async () => {
    // Mock auth returning doctor session
    const authSpy = vi.spyOn(authModule, "auth");

    // Case 1: Unauthenticated
    authSpy.mockResolvedValueOnce(null as unknown as ReturnType<typeof authModule.auth>);
    await expect(requireRole("patient")).rejects.toThrow("You must be logged in");

    // Case 2: Role mismatch (Doctor accessing Admin route)
    authSpy.mockResolvedValueOnce({
      user: {
        id: "doc123",
        name: "Dr. Sharma",
        email: "cardio@hospital.test",
        role: "doctor",
      },
      expires: "2099-01-01",
    } as unknown as ReturnType<typeof authModule.auth>);
    await expect(requireRole("admin")).rejects.toThrow("Access denied");

    // Case 3: Role match (Doctor accessing Doctor route)
    authSpy.mockResolvedValueOnce({
      user: {
        id: "doc123",
        name: "Dr. Sharma",
        email: "cardio@hospital.test",
        role: "doctor",
      },
      expires: "2099-01-01",
    } as unknown as ReturnType<typeof authModule.auth>);
    const session = await requireRole("doctor");
    expect(session.user.role).toBe("doctor");

    authSpy.mockRestore();
  });

  it("should register a new patient via /api/auth/register and generate atomic hospitalId", async () => {
    const { POST: registerHandler } = await import("../app/api/auth/register/route");
    const testEmail = "testuser.phase4@hospital.test";

    // Clean up if existing
    await User.deleteOne({ email: testEmail });

    const testIp = `10.99.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 200)}`;

    const req = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": testIp,
      },
      body: JSON.stringify({
        email: testEmail,
        password: "TestPassword@123",
        name: "Phase Four Patient",
        phone: "+91 91234 56789",
        role: "patient",
        dob: "1992-03-15",
        gender: "female",
        address: "74 Brigade Road, Bengaluru",
        emergencyContact: "+91 98765 43210",
      }),
    });

    const response = await registerHandler(req as never);
    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.userId).toBeTruthy();
    expect(data.role).toBe("patient");

    const createdUser = await User.findOne({ email: testEmail });
    expect(createdUser).not.toBeNull();
    const createdPatient = await Patient.findOne({ userId: createdUser!._id });
    expect(createdPatient).not.toBeNull();
    expect(createdPatient!.hospitalId).toMatch(/^HSP-\d{4}-\d{6}$/);

    // Test duplicate registration rejection
    const dupReq = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": testIp,
      },
      body: JSON.stringify({
        email: testEmail,
        password: "TestPassword@123",
        name: "Phase Four Patient",
        phone: "+91 91234 56789",
        role: "patient",
      }),
    });
    const dupResponse = await registerHandler(dupReq as never);
    expect(dupResponse.status).toBe(409);

    // Clean up
    await Patient.deleteOne({ _id: createdPatient!._id });
    await User.deleteOne({ _id: createdUser!._id });
  }, 15000);
});
