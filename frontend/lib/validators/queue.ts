import { z } from "zod";
import { sanitizeText } from "@/lib/utils/sanitize";

export const queueJoinSchema = z.object({
  departmentId: z.string().min(1, "Department is required"),
  type: z.enum(["appointment", "walkin"]).default("walkin"),
  priority: z.coerce.number().int().min(0).max(3).optional(),
  priorityReason: z
    .string()
    .max(255)
    .optional()
    .transform((val) => (val ? sanitizeText(val) : undefined)),
  patientId: z.string().optional(),
});

export type QueueJoinInput = z.infer<typeof queueJoinSchema>;

export const prescriptionItemSchema = z.object({
  drug: z.string().min(1, "Drug name is required").transform(sanitizeText),
  dose: z.string().min(1, "Dose is required").transform(sanitizeText),
  frequency: z.string().min(1, "Frequency is required").transform(sanitizeText),
  duration: z.string().min(1, "Duration is required").transform(sanitizeText),
  notes: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : "")),
});

export const requestedTestItemSchema = z.object({
  name: z.string().min(1, "Test name is required").transform(sanitizeText),
  urgency: z.enum(["Routine", "Urgent", "STAT"]).default("Routine"),
});

export const consultationCompleteSchema = z.object({
  complaint: z.string().min(1, "Chief complaint is required").transform(sanitizeText),
  observations: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : "")),
  assessment: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : "")),
  diagnosis: z.string().min(1, "Diagnosis is required").transform(sanitizeText),
  prescription: z.array(prescriptionItemSchema).default([]),
  requestedTests: z.array(requestedTestItemSchema).default([]),
  notes: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : "")),
});

export type ConsultationCompleteInput = z.infer<typeof consultationCompleteSchema>;
