import { z } from "zod";

export const assessmentQuestionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["mcq", "short_answer", "code", "scenario", "file_submission", "practical"]).default("mcq"),
  prompt: z.string().min(3),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string().optional(),
  points: z.number().positive().default(1),
});

export const createAssessmentSchema = z.object({
  invitedIds: z.array(z.string().uuid()).max(200).optional(),
  communityId: z.string().uuid().nullable().optional(),
  title: z.string().min(3).max(160),
  description: z.string().max(2000).default(""),
  skillTags: z.array(z.string().min(1).max(64)).min(1).max(20),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("intermediate"),
  timeLimitMinutes: z.number().int().positive().max(240).nullable().optional(),
  passingScore: z.number().int().min(0).max(100).default(70),
  questions: z.array(assessmentQuestionSchema).min(1),
  isPublished: z.boolean().default(true),
});

export const submitAssessmentSchema = z.object({
  answers: z.record(z.string(), z.string()),
});
