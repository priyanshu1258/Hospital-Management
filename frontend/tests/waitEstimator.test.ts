import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db/connect";
import { estimateWait } from "../lib/services/waitEstimator";
import { Department, Doctor, QueueEntry, Patient, User } from "../lib/db/models";

describe("Wait Time Estimator Tests", () => {
  let testDept: InstanceType<typeof Department>;
  let testPatient: InstanceType<typeof Patient>;
  let targetEntry: InstanceType<typeof QueueEntry>;
  const createdDoctorIds: mongoose.Types.ObjectId[] = [];
  const createdQueueIds: mongoose.Types.ObjectId[] = [];

  beforeAll(async () => {
    await connectToDatabase();

    // Create an isolated test department
    testDept = await Department.create({
      name: "Test Wait Dept",
      code: "TWAIT",
      description: "Isolated department for wait estimation unit tests",
      avgConsultationMin: 15,
      isActive: true,
    });

    testPatient = (await Patient.findOne())!;

    // Create a target waiting patient with priority 3 (Routine)
    targetEntry = await QueueEntry.create({
      patientId: testPatient._id,
      departmentId: testDept._id,
      tokenNumber: 99,
      tokenDate: "2029-01-01",
      priority: 3,
      type: "walkin",
      status: "waiting",
      enqueuedAt: new Date(),
      estimatedServiceMin: 15,
      version: 0,
    });
    createdQueueIds.push(targetEntry._id as mongoose.Types.ObjectId);
  });

  afterAll(async () => {
    // Clean up test entries
    await QueueEntry.deleteMany({ _id: { $in: createdQueueIds } });
    await Doctor.deleteMany({ _id: { $in: createdDoctorIds } });
    await Department.deleteOne({ _id: testDept._id });
    await mongoose.disconnect();
  });

  it("estimate increases with queue length", async () => {
    // Base doctor: 1 available doctor
    const testDocUser = await User.findOne({ role: "doctor" });
    const doc1 = await Doctor.create({
      userId: testDocUser!._id,
      departmentId: testDept._id,
      specialization: "General",
      registrationNo: "MCI-TEST-DOC1",
      avgConsultationMin: 15,
      status: "available",
    });
    createdDoctorIds.push(doc1._id as mongoose.Types.ObjectId);

    // Initial wait with 0 patients ahead
    const initialWait = await estimateWait(targetEntry._id as mongoose.Types.ObjectId);

    // Add 3 high-priority patients ahead (P0 and P1)
    for (let i = 1; i <= 3; i++) {
      const aheadEntry = await QueueEntry.create({
        patientId: testPatient._id,
        departmentId: testDept._id,
        tokenNumber: i,
        tokenDate: "2029-01-01",
        priority: 1, // Higher priority than targetEntry (priority 3)
        type: "walkin",
        status: "waiting",
        enqueuedAt: new Date(),
        estimatedServiceMin: 15,
        version: 0,
      });
      createdQueueIds.push(aheadEntry._id as mongoose.Types.ObjectId);
    }

    const waitWithThreeAhead = await estimateWait(
      targetEntry._id as mongoose.Types.ObjectId
    );

    expect(waitWithThreeAhead).toBeGreaterThan(initialWait);

    // Add 3 more patients ahead (total 6 ahead)
    for (let i = 4; i <= 6; i++) {
      const moreAhead = await QueueEntry.create({
        patientId: testPatient._id,
        departmentId: testDept._id,
        tokenNumber: i,
        tokenDate: "2029-01-01",
        priority: 1,
        type: "walkin",
        status: "waiting",
        enqueuedAt: new Date(),
        estimatedServiceMin: 15,
        version: 0,
      });
      createdQueueIds.push(moreAhead._id as mongoose.Types.ObjectId);
    }

    const waitWithSixAhead = await estimateWait(
      targetEntry._id as mongoose.Types.ObjectId
    );

    expect(waitWithSixAhead).toBeGreaterThan(waitWithThreeAhead);
  });

  it("estimate decreases with more doctors", async () => {
    const testDocUser = await User.findOne({ role: "doctor" });

    // Measure wait with current 1 doctor
    const waitWithOneDoctor = await estimateWait(
      targetEntry._id as mongoose.Types.ObjectId
    );

    // Add a 2nd and 3rd available doctor to parallelize the queue
    const doc2 = await Doctor.create({
      userId: testDocUser!._id,
      departmentId: testDept._id,
      specialization: "General",
      registrationNo: "MCI-TEST-DOC2",
      avgConsultationMin: 15,
      status: "available",
    });
    createdDoctorIds.push(doc2._id as mongoose.Types.ObjectId);

    const doc3 = await Doctor.create({
      userId: testDocUser!._id,
      departmentId: testDept._id,
      specialization: "General",
      registrationNo: "MCI-TEST-DOC3",
      avgConsultationMin: 15,
      status: "available",
    });
    createdDoctorIds.push(doc3._id as mongoose.Types.ObjectId);

    const waitWithThreeDoctors = await estimateWait(
      targetEntry._id as mongoose.Types.ObjectId
    );

    // Wait time with 3 doctors serving in parallel should be substantially lower than with 1 doctor
    expect(waitWithThreeDoctors).toBeLessThan(waitWithOneDoctor);
  });
});
