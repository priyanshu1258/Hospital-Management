import { z } from "zod";

export const createPatientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().min(5, "Valid phone number required"),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date of birth must be YYYY-MM-DD").optional().or(z.literal("")),
  gender: z.enum(["male", "female", "other"]).default("male"),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
  abhaRef: z.string().optional(),
});

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
