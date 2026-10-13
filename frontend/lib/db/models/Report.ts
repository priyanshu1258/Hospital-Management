import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ReportType = "blood" | "ecg" | "xray" | "mri" | "pdf" | "other";

export interface IReportMetadata {
  labName?: string;
  testDate?: string;
}

export interface IReport extends Document {
  patientId: Types.ObjectId;
  visitId?: Types.ObjectId;
  departmentId?: Types.ObjectId;
  type: ReportType;
  title: string;
  fileUrl: string;
  cloudinaryPublicId?: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: Types.ObjectId;
  uploadedAt: Date;
  metadata: IReportMetadata;
}

const ReportSchema = new Schema<IReport>(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    visitId: {
      type: Schema.Types.ObjectId,
      ref: "Visit",
      default: undefined,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      default: undefined,
    },
    type: {
      type: String,
      enum: ["blood", "ecg", "xray", "mri", "pdf", "other"],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    cloudinaryPublicId: {
      type: String,
      default: undefined,
    },
    mimeType: {
      type: String,
      required: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      labName: { type: String, default: "" },
      testDate: { type: String, default: "" },
    },
  },
  {
    timestamps: false,
  }
);

ReportSchema.index({ patientId: 1, uploadedAt: -1 });

export const Report: Model<IReport> =
  mongoose.models.Report || mongoose.model<IReport>("Report", ReportSchema);

export default Report;
