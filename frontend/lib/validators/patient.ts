import { z } from "zod";
import { sanitizeText } from "@/lib/utils/sanitize";

export const createPatientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").transform(sanitizeText),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().min(5, "Valid phone number required"),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date of birth must be YYYY-MM-DD").optional().or(z.literal("")),
  gender: z
    .preprocess(
      (val) => (typeof val === "string" ? val.trim().toLowerCase() : val),
      z.enum(["male", "female", "other"]).default("male")
    ),
  address: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : "")),
  emergencyContact: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : "")),
  abhaRef: z.string().optional(),
});

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
