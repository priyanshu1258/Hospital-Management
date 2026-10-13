import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type DoctorStatus = "available" | "busy" | "offline";

export interface IDoctor extends Document {
  userId: Types.ObjectId;
  departmentId: Types.ObjectId;
  specialization: string;
  registrationNo: string;
  avgConsultationMin: number;
  status: DoctorStatus;
  currentQueueEntryId?: Types.ObjectId;
  lastAssignedAt?: Date;
  createdAt: Date;
}

const DoctorSchema = new Schema<IDoctor>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: true,
      index: true,
    },
    specialization: {
      type: String,
      required: true,
      trim: true,
    },
    registrationNo: {
      type: String,
      required: true,
      trim: true,
    },
    avgConsultationMin: {
      type: Number,
      default: 12,
    },
    status: {
      type: String,
      enum: ["available", "busy", "offline"],
      default: "available",
      index: true,
    },
    currentQueueEntryId: {
      type: Schema.Types.ObjectId,
      ref: "QueueEntry",
      default: undefined,
    },
    lastAssignedAt: {
      type: Date,
      default: undefined,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

DoctorSchema.index({ departmentId: 1, status: 1 });

export const Doctor: Model<IDoctor> =
  mongoose.models.Doctor || mongoose.model<IDoctor>("Doctor", DoctorSchema);

export default Doctor;
