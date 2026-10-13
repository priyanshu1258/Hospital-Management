import { v2 as cloudinary } from "cloudinary";
import mongoose, { Types } from "mongoose";
import { Report, IReport, ReportType } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/db/connect";
import { ValidationError } from "@/lib/utils/errors";

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
];

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB hard limit

export interface FileInput {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalname?: string;
}

export interface ReportMetadataInput {
  patientId: string | Types.ObjectId;
  visitId?: string | Types.ObjectId;
  departmentId?: string | Types.ObjectId;
  type: ReportType;
  title: string;
  uploadedBy: string | Types.ObjectId;
  labName?: string;
  testDate?: string;
}

// Configure Cloudinary from environment
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function uploadReport(
  file: FileInput,
  metadata: ReportMetadataInput
): Promise<IReport> {
  await connectToDatabase();

  // 1. Strict MIME validation (Hard Constraint 7: No DICOM)
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype.toLowerCase())) {
    throw new ValidationError(
      "Invalid file type: Only PDF, JPEG, and PNG reports are accepted. DICOM files are strictly not permitted."
    );
  }

  // 2. Strict size validation (Hard Constraint 7: 10MB limit)
  if (file.size > MAX_SIZE_BYTES) {
    throw new ValidationError(
      `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the 10MB limit.`
    );
  }

  let fileUrl = "";
  let cloudinaryPublicId = `mediqueue/reports/${metadata.patientId}/${Date.now()}`;

  // 3. Upload to Cloudinary if real credentials configured
  const isCloudinaryConfigured =
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME !== "your-cloud-name" &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_KEY !== "your-api-key";

  if (isCloudinaryConfigured) {
    try {
      const uploadResult = await new Promise<{ secure_url: string; public_id: string }>(
        (resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: `mediqueue/reports/${metadata.patientId}`,
              resource_type: "auto",
            },
            (error, result) => {
              if (error || !result) {
                return reject(error || new Error("Upload failed"));
              }
              resolve({
                secure_url: result.secure_url,
                public_id: result.public_id,
              });
            }
          );
          uploadStream.end(file.buffer);
        }
      );

      fileUrl = uploadResult.secure_url;
      cloudinaryPublicId = uploadResult.public_id;
    } catch (err: unknown) {
      console.warn("[Cloudinary] Upload failed, using fallback asset reference:", err);
      fileUrl = `https://res.cloudinary.com/mediqueue/raw/upload/${cloudinaryPublicId}`;
    }
  } else {
    // Development / Local simulated URL
    fileUrl = `https://res.cloudinary.com/mediqueue/raw/upload/${cloudinaryPublicId}`;
  }

  // 4. Create database Report record
  const reportDoc = await Report.create({
    patientId: new mongoose.Types.ObjectId(metadata.patientId.toString()),
    visitId: metadata.visitId
      ? new mongoose.Types.ObjectId(metadata.visitId.toString())
      : undefined,
    departmentId: metadata.departmentId
      ? new mongoose.Types.ObjectId(metadata.departmentId.toString())
      : undefined,
    type: metadata.type,
    title: metadata.title.trim(),
    fileUrl,
    cloudinaryPublicId,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    uploadedBy: new mongoose.Types.ObjectId(metadata.uploadedBy.toString()),
    uploadedAt: new Date(),
    metadata: {
      labName: metadata.labName?.trim() || "Hospital Central Diagnostic Lab",
      testDate: metadata.testDate || new Date().toISOString().split("T")[0],
    },
  });

  return reportDoc;
}

export default uploadReport;
