import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type QueueStatus =
  | "waiting"
  | "called"
  | "in_consult"
  | "done"
  | "no_show"
  | "abandoned";

export type QueueType = "appointment" | "walkin";
export type PriorityLevel = 0 | 1 | 2 | 3;

export interface IQueueEntry extends Document {
  patientId: Types.ObjectId;
  departmentId: Types.ObjectId;
  doctorId?: Types.ObjectId;
  visitId?: Types.ObjectId;
  tokenNumber: number;
  tokenDate: string;
  priority: PriorityLevel;
  priorityReason?: string;
  prioritySetBy?: Types.ObjectId;
  type: QueueType;
  arrivalTime: Date;
  enqueuedAt: Date;
  calledAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  status: QueueStatus;
  estimatedWaitMin?: number;
  estimatedServiceMin: number;
  version: number;
  createdAt: Date;
}

const QueueEntrySchema = new Schema<IQueueEntry>(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: true,
      index: true,
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: "Doctor",
      default: undefined,
    },
    visitId: {
      type: Schema.Types.ObjectId,
      ref: "Visit",
      default: undefined,
    },
    tokenNumber: {
      type: Number,
      required: true,
    },
    tokenDate: {
      type: String,
      required: true, // Format: YYYY-MM-DD
    },
    priority: {
      type: Number,
      enum: [0, 1, 2, 3],
      default: 3,
      required: true,
    },
    priorityReason: {
      type: String,
      default: undefined,
    },
    prioritySetBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: undefined,
    },
    type: {
      type: String,
      enum: ["appointment", "walkin"],
      default: "walkin",
      required: true,
    },
    arrivalTime: {
      type: Date,
      default: Date.now,
      required: true,
    },
    enqueuedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    calledAt: {
      type: Date,
      default: undefined,
    },
    startedAt: {
      type: Date,
      default: undefined,
    },
    completedAt: {
      type: Date,
      default: undefined,
    },
    status: {
      type: String,
      enum: [
        "waiting",
        "called",
        "in_consult",
        "done",
        "no_show",
        "abandoned",
      ],
      default: "waiting",
      required: true,
    },
    estimatedWaitMin: {
      type: Number,
      default: undefined,
    },
    estimatedServiceMin: {
      type: Number,
      default: 12,
      required: true,
    },
    version: {
      type: Number,
      default: 0,
      required: true,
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

// Indexes defined in specification
QueueEntrySchema.index({ departmentId: 1, status: 1, priority: 1, enqueuedAt: 1 });
QueueEntrySchema.index({ patientId: 1, createdAt: -1 });
QueueEntrySchema.index({ tokenDate: 1, departmentId: 1 });

export const QueueEntry: Model<IQueueEntry> =
  mongoose.models.QueueEntry ||
  mongoose.model<IQueueEntry>("QueueEntry", QueueEntrySchema);

export default QueueEntry;
