import { z } from "zod";

export const createCommunitySchema = z.object({
  name: z.string().min(3).max(120),
  slug: z
    .string()
    .min(3)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only.")
    .optional(),
  description: z.string().max(2000).default(""),
  category: z.string().min(2).max(60).default("general"),
  isPublic: z.boolean().default(true),
});
