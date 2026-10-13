import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address").toLowerCase().trim(),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  email: z.string().email("Invalid email address").toLowerCase().trim(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters").trim(),
  phone: z.string().min(10, "Phone number must be at least 10 digits").trim(),
  role: z.enum(["patient", "doctor", "admin"], {
    errorMap: () => ({ message: "Role must be patient, doctor, or admin" }),
  }),
  // Optional Patient details
  dob: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
  abhaRef: z.string().optional(),
  // Optional Doctor details
  departmentId: z.string().optional(),
  specialization: z.string().optional(),
  registrationNo: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
