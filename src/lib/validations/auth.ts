import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters."),
  fullName: z.string().min(2).max(120),
  role: z.enum(["freelancer", "agency"]),
  companyName: z.string().min(2).max(160).optional(),
  headline: z.string().max(160).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
