import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IPatient extends Document {
  userId: Types.ObjectId;
  hospitalId: string;
  abhaRef?: string;
  name: string;
  dob: string;
  gender: "male" | "female" | "other";
  address: string;
  emergencyContact: string;
  createdAt: Date;
}

const PatientSchema = new Schema<IPatient>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    hospitalId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    abhaRef: {
      type: String,
      trim: true,
      default: undefined,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dob: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    emergencyContact: {
      type: String,
      required: true,
      trim: true,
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

export const Patient: Model<IPatient> =
  mongoose.models.Patient || mongoose.model<IPatient>("Patient", PatientSchema);

export default Patient;
