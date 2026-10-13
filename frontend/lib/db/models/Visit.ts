import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IPrescriptionItem {
  drug: string;
  dose: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export type TestUrgency = "Routine" | "Urgent" | "STAT";

export interface IRequestedTest {
  name: string;
  urgency: TestUrgency;
}

export interface IVisit extends Document {
  patientId: Types.ObjectId;
  doctorId: Types.ObjectId;
  departmentId: Types.ObjectId;
  queueEntryId?: Types.ObjectId;
  complaint: string;
  observations?: string;
  assessment?: string;
  diagnosis: string;
  prescription: IPrescriptionItem[];
  requestedTests: IRequestedTest[];
  notes?: string;
  startedAt: Date;
  endedAt?: Date;
  durationMin?: number;
  createdAt: Date;
}

const PrescriptionItemSchema = new Schema<IPrescriptionItem>(
  {
    drug: { type: String, required: true, trim: true },
    dose: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

const RequestedTestSchema = new Schema<IRequestedTest>(
  {
    name: { type: String, required: true, trim: true },
    urgency: {
      type: String,
      enum: ["Routine", "Urgent", "STAT"],
      default: "Routine",
    },
  },
  { _id: false }
);

const VisitSchema = new Schema<IVisit>(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
      index: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: true,
      index: true,
    },
    queueEntryId: {
      type: Schema.Types.ObjectId,
      ref: "QueueEntry",
      default: undefined,
    },
    complaint: {
      type: String,
      required: true,
      trim: true,
    },
    observations: {
      type: String,
      default: "",
    },
    assessment: {
      type: String,
      default: "",
    },
    diagnosis: {
      type: String,
      required: true,
      trim: true,
    },
    prescription: {
      type: [PrescriptionItemSchema],
      default: [],
    },
    requestedTests: {
      type: [RequestedTestSchema],
      default: [],
    },
    notes: {
      type: String,
      default: "",
    },
    startedAt: {
      type: Date,
      required: true,
    },
    endedAt: {
      type: Date,
      default: undefined,
    },
    durationMin: {
      type: Number,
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

// Index defined in specification
VisitSchema.index({ patientId: 1, startedAt: -1 });

export const Visit: Model<IVisit> =
  mongoose.models.Visit || mongoose.model<IVisit>("Visit", VisitSchema);

export default Visit;
