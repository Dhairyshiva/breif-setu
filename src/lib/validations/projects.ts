import { z } from "zod";
import { structuredBriefV2Schema } from "@/lib/agents/project-structuring/schema";

export const deliverableSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  acceptanceCriteria: z.array(z.string()).default([]),
});

export const milestoneSchema = z.object({
  phase: z.string().min(1),
  durationDays: z.number().int().positive(),
  deliverables: z.array(z.string()).default([]),
});

export const structuredBriefDataSchema = z.object({
  summary: z.string(),
  editor: z.record(z.string(), z.string()).optional(),
  missingFields: z.array(z.string()).optional(),
  objectives: z.array(z.string()).default([]),
  deliverables: z.array(deliverableSchema).default([]),
  requiredSkills: z.array(z.string()).default([]),
  timelineMilestones: z.array(milestoneSchema).default([]),
  budgetEstimate: z
    .object({
      min: z.number().nonnegative(),
      max: z.number().nonnegative(),
      currency: z.string().default("USD"),
    })
    .optional(),
  risksAndAssumptions: z.array(z.string()).default([]),
});

export const createProjectSchema = z.object({
  title: z.string().min(3).max(160),
  status: z.enum(["draft", "open"]).default("open"),
  budgetMin: z.number().nonnegative().nullable().optional(),
  budgetMax: z.number().nonnegative().nullable().optional(),
  currency: z.string().min(3).max(6).default("USD"),
  deadline: z.string().datetime().nullable().optional(),
});

export const updateProjectSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  status: z.enum(["draft", "open", "in_progress", "in_review", "completed", "cancelled"]).optional(),
  budgetMin: z.number().nonnegative().nullable().optional(),
  budgetMax: z.number().nonnegative().nullable().optional(),
  currency: z.string().min(3).max(6).optional(),
  deadline: z.string().datetime().nullable().optional(),
});

export const assignProjectSchema = z.object({
  freelancerId: z.string().uuid(),
});

export const upsertBriefSchema = z.object({
  rawPrompt: z.string().default(""),
  structuredData: z.union([structuredBriefV2Schema, structuredBriefDataSchema]),
  aiModel: z.string().max(100).nullable().optional(),
});

export const aiParseBriefRequestSchema = z.object({
  projectId: z.string().uuid().optional(),
  rawPrompt: z.string().min(10, "Provide a project description of at least 10 characters."),
  context: z
    .object({
      industry: z.string().optional(),
      budgetRange: z.string().optional(),
      deadline: z.string().optional(),
    })
    .optional(),
});

export const createTaskSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(4000).default(""),
  status: z.enum(["todo", "in_progress", "review", "done"]).default("todo"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  assigneeId: z.string().uuid().nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  position: z.number().int().min(0).default(0),
  responsibilities: z.array(z.string()).optional(),
  requiredSkills: z.array(z.string()).optional(),
  deliverables: z.array(z.string()).optional(),
  submissionInstructions: z.string().optional(),
  evaluationCriteria: z.string().optional(),
  linkedAssessmentId: z.string().uuid().nullable().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(2).max(160).optional(),
  description: z.string().max(3000).optional(),
  status: z.enum(["todo", "in_progress", "review", "done"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  assigneeId: z.string().uuid().nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  position: z.number().int().min(0).optional(),
});

export const createMessageSchema = z.object({
  content: z.string().min(1).max(4000),
  attachments: z
    .array(
      z.object({
        name: z.string(),
        url: z.string().url(),
        mimeType: z.string().optional(),
      }),
    )
    .default([]),
});
