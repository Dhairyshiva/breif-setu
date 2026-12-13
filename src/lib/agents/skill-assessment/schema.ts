import { z } from "zod";

export const rubricCriterionSchema = z.object({
  criterion: z.string().min(2),
  weight: z.number().positive(),
  description: z.string().default(""),
  isCritical: z.boolean().default(false),
  criticalFloorPoints: z.number().nonnegative().default(0),
});

export type RubricCriterion = z.infer<typeof rubricCriterionSchema>;

export const generatedQuestionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["mcq", "short_answer", "practical"]).default("mcq"),
  skill: z.string(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  prompt: z.string().min(5),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string().optional(),
  evaluationCriteria: z.string().default(""),
  points: z.number().positive().default(25),
});

export type GeneratedQuestion = z.infer<typeof generatedQuestionSchema>;

export const generateAssessmentInputSchema = z.object({
  agencyRequirements: z.string().min(10),
  requiredSkills: z.array(z.string().min(1)).min(1),
  desiredSkillLevel: z.enum(["beginner", "intermediate", "advanced"]).default("intermediate"),
  passingThreshold: z.number().int().min(1).max(100).default(75),
  questionCount: z.number().int().min(1).max(10).default(4),
  rubric: z.array(rubricCriterionSchema).min(1),
});

export const evaluateSubmissionInputSchema = z.object({
  assessmentId: z.string().uuid(),
  submissionId: z.string().uuid().optional(),
  questions: z.array(generatedQuestionSchema),
  rubric: z.array(rubricCriterionSchema).default([]),
  passingThreshold: z.number().int().min(1).max(100).default(75),
  answers: z.record(z.string(), z.string()),
  disputed: z.boolean().default(false),
});
