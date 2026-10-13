import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db/connect";
import { computeScore, reapNoShows, getNextPatient } from "../lib/services/queueEngine";
import { QueueEntry, Doctor, Department, Patient, User } from "../lib/db/models";

describe("Queue Engine & Scoring Algorithm Tests", () => {
  const now = new Date();

  it("priority ordering (P0 > P1 > P2 > P3) at same enqueue time", () => {
    const baseEntry = {
      enqueuedAt: now,
      type: "walkin",
      estimatedServiceMin: 12,
    };

    const scoreP0 = computeScore({ ...baseEntry, priority: 0 }, now);
    const scoreP1 = computeScore({ ...baseEntry, priority: 1 }, now);
    const scoreP2 = computeScore({ ...baseEntry, priority: 2 }, now);
    const scoreP3 = computeScore({ ...baseEntry, priority: 3 }, now);

    expect(scoreP0).toBeGreaterThan(scoreP1);
    expect(scoreP1).toBeGreaterThan(scoreP2);
    expect(scoreP2).toBeGreaterThan(scoreP3);

    // Verify exact point margins
    expect(scoreP0 - scoreP1).toBeCloseTo(100);
    expect(scoreP1 - scoreP2).toBeCloseTo(100);
    expect(scoreP2 - scoreP3).toBeCloseTo(100);
  });

  it("aging: a P3 waiting 100 min outranks a fresh P1", () => {
    const hundredMinsAgo = new Date(now.getTime() - 100 * 60 * 1000);

    const waitingP3 = {
      priority: 3,
      enqueuedAt: hundredMinsAgo,
      type: "walkin",
      estimatedServiceMin: 12,
    };

    const freshP1 = {
      priority: 1,
      enqueuedAt: now,
      type: "walkin",
      estimatedServiceMin: 12,
    };

    const scoreP3 = computeScore(waitingP3, now);
    const scoreFreshP1 = computeScore(freshP1, now);

    expect(scoreP3).toBeGreaterThan(scoreFreshP1);
  });

  it("appointment edge over walk-in at same priority", () => {
    const appointmentEntry = {
      priority: 2,
      enqueuedAt: now,
      type: "appointment",
      estimatedServiceMin: 12,
    };

    const walkinEntry = {
      priority: 2,
      enqueuedAt: now,
      type: "walkin",
      estimatedServiceMin: 12,
    };

    const scoreAppt = computeScore(appointmentEntry, now);
    const scoreWalkin = computeScore(walkinEntry, now);

    expect(scoreAppt).toBeGreaterThan(scoreWalkin);
    expect(scoreAppt - scoreWalkin).toBe(5);
  });

  it("service-time edge: 5-min consult outranks 30-min at same score", () => {
    const quickConsult = {
      priority: 2,
      enqueuedAt: now,
      type: "walkin",
      estimatedServiceMin: 5,
    };

    const longConsult = {
      priority: 2,
      enqueuedAt: now,
      type: "walkin",
      estimatedServiceMin: 30,
    };

    const scoreQuick = computeScore(quickConsult, now);
    const scoreLong = computeScore(longConsult, now);

    expect(scoreQuick).toBeGreaterThan(scoreLong);
  });

  describe("Integration: No-Show Reaper & Next Patient Selection", () => {
    beforeAll(async () => {
      await connectToDatabase();
    });

    afterAll(async () => {
      await mongoose.disconnect();
    });

    it("reapNoShows marks called entries over 5 min as no_show and frees doctor", async () => {
      const dept = await Department.findOne({ code: "CARD" });
      const doctor = await Doctor.findOne({ departmentId: dept!._id });
      const patient = await Patient.findOne();

      expect(dept).not.toBeNull();
      expect(doctor).not.toBeNull();
      expect(patient).not.toBeNull();

      // Create an expired called entry (> 5 min ago)
      const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000);
      const expiredEntry = await QueueEntry.create({
        patientId: patient!._id,
        departmentId: dept!._id,
        doctorId: doctor!._id,
        tokenNumber: 991,
        tokenDate: "2025-01-01",
        priority: 2,
        type: "walkin",
        status: "called",
        calledAt: tenMinsAgo,
        arrivalTime: tenMinsAgo,
        enqueuedAt: tenMinsAgo,
        estimatedServiceMin: 12,
        version: 0,
      });

      // Mark doctor busy with this entry
      await Doctor.updateOne(
        { _id: doctor!._id },
        { $set: { status: "busy", currentQueueEntryId: expiredEntry._id } }
      );

      const reapedCount = await reapNoShows(dept!._id);
      expect(reapedCount).toBeGreaterThanOrEqual(1);

      const updatedEntry = await QueueEntry.findById(expiredEntry._id);
      expect(updatedEntry?.status).toBe("no_show");

      const updatedDoctor = await Doctor.findById(doctor!._id);
      expect(updatedDoctor?.status).toBe("available");
      expect(updatedDoctor?.currentQueueEntryId).toBeUndefined();

      // Clean up
      await QueueEntry.deleteOne({ _id: expiredEntry._id });
    });
  });
});
