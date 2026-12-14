import { z } from "zod";

export const updateFreelancerProfileSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  headline: z.string().max(160).optional(),
  bio: z.string().max(3000).optional(),
  skills: z.array(z.string().min(1).max(64)).max(40).optional(),
  hourlyRate: z.number().nonnegative().max(10000).nullable().optional(),
  experienceYears: z.number().int().min(0).max(60).optional(),
  portfolioUrl: z.string().url().nullable().or(z.literal("")).optional(),
  availabilityStatus: z.enum(["available", "busy", "unavailable"]).optional(),
});

export const updateAgencyProfileSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  companyName: z.string().min(2).max(160).optional(),
  tagline: z.string().max(200).optional(),
  description: z.string().max(4000).optional(),
  websiteUrl: z.string().url().nullable().or(z.literal("")).optional(),
  industry: z.string().max(100).nullable().optional(),
  teamSize: z.string().max(50).nullable().optional(),
  location: z.string().max(120).nullable().optional(),
});
