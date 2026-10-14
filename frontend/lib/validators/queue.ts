import { z } from "zod";

export const queueJoinSchema = z.object({
  departmentId: z.string().min(1, "Department is required"),
  type: z.enum(["appointment", "walkin"]).default("walkin"),
  priority: z.coerce.number().int().min(0).max(3).optional(),
  priorityReason: z.string().max(255).optional(),
  patientId: z.string().optional(),
});

export type QueueJoinInput = z.infer<typeof queueJoinSchema>;

export const prescriptionItemSchema = z.object({
  drug: z.string().min(1, "Drug name is required"),
  dose: z.string().min(1, "Dose is required"),
  frequency: z.string().min(1, "Frequency is required"),
  duration: z.string().min(1, "Duration is required"),
  notes: z.string().optional(),
});

export const requestedTestItemSchema = z.object({
  name: z.string().min(1, "Test name is required"),
  urgency: z.enum(["Routine", "Urgent", "STAT"]).default("Routine"),
});

export const consultationCompleteSchema = z.object({
  complaint: z.string().min(1, "Chief complaint is required"),
  observations: z.string().optional(),
  assessment: z.string().optional(),
  diagnosis: z.string().min(1, "Diagnosis is required"),
  prescription: z.array(prescriptionItemSchema).default([]),
  requestedTests: z.array(requestedTestItemSchema).default([]),
  notes: z.string().optional(),
});

export type ConsultationCompleteInput = z.infer<typeof consultationCompleteSchema>;
