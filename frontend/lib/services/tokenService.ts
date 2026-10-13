import mongoose, { Types } from "mongoose";
import { Counter, Department } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/db/connect";

export async function generateToken(
  departmentId: string | Types.ObjectId,
  dateStr?: string
): Promise<number> {
  await connectToDatabase();

  const tokenDate = dateStr || new Date().toISOString().split("T")[0];

  let deptCode = "GENM";
  if (typeof departmentId === "string" && departmentId.length <= 5) {
    deptCode = departmentId.toUpperCase();
  } else {
    const dept = await Department.findById(departmentId);
    if (dept) {
      deptCode = dept.code;
    }
  }

  const key = `token_${deptCode}_${tokenDate}`;

  const counter = await Counter.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return counter.seq;
}

export default generateToken;
