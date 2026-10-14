import { z } from "zod";

export const uploadReportSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required"),
  visitId: z.string().optional(),
  type: z.enum(["blood", "ecg", "xray", "mri", "pdf", "other"]).default("other"),
  title: z.string().min(1, "Report title is required"),
  labName: z.string().optional(),
  testDate: z.string().optional(),
});

export type UploadReportInput = z.infer<typeof uploadReportSchema>;
