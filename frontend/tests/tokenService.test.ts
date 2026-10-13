import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db/connect";
import { generateToken } from "../lib/services/tokenService";
import { Counter, Department } from "../lib/db/models";

describe("Token Service Concurrency Tests", () => {
  beforeAll(async () => {
    await connectToDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it("100 concurrent generateToken calls yield 100 unique sequential numbers", async () => {
    const testDate = "2029-12-31"; // Isolated date for concurrency test
    const dept = await Department.findOne({ code: "CARD" });
    expect(dept).not.toBeNull();

    const counterKey = `token_${dept!.code}_${testDate}`;
    // Ensure clean starting counter
    await Counter.deleteOne({ _id: counterKey });

    // Execute 100 concurrent token generation calls in parallel
    const tokenPromises = Array.from({ length: 100 }, () =>
      generateToken(dept!._id, testDate)
    );

    const tokens = await Promise.all(tokenPromises);

    // 1. Verify exact count
    expect(tokens.length).toBe(100);

    // 2. Verify all 100 are strictly unique (no collisions)
    const uniqueTokens = new Set(tokens);
    expect(uniqueTokens.size).toBe(100);

    // 3. Verify contiguous sequence from 1 to 100
    const sortedTokens = [...tokens].sort((a, b) => a - b);
    expect(sortedTokens[0]).toBe(1);
    expect(sortedTokens[99]).toBe(100);
    expect(sortedTokens).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));

    // Clean up
    await Counter.deleteOne({ _id: counterKey });
  });
});
