import { z } from "zod";

export const fieldStatusSchema = z.enum([
  "confirmed",
  "unclear",
  "missing",
  "not_applicable",
]);

export type FieldStatus = z.infer<typeof fieldStatusSchema>;

export function briefFieldSchema<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.object({
    value: valueSchema.nullable(),
    status: fieldStatusSchema,
    sourceQuote: z.string().nullable().default(null),
    unclearReason: z.string().nullable().default(null),
  });
}

export const clarificationQuestionSchema = z.object({
  id: z.string(),
  field: z.string(),
  priority: z.enum(["blocking", "important", "nice_to_have"]),
  question: z.string(),
  suggestedOptions: z.array(z.string()).default([]),
});

export type ClarificationQuestion = z.infer<typeof clarificationQuestionSchema>;

export const structuredBriefV2Schema = z.object({
  projectTitle: briefFieldSchema(z.string()),
  objective: briefFieldSchema(z.string()),
  projectDescription: briefFieldSchema(z.string()),
  scopeOfWork: briefFieldSchema(z.array(z.string())),
  deliverables: briefFieldSchema(z.array(z.string())),
  requiredSkills: briefFieldSchema(z.array(z.string())),
  assetsAndResources: briefFieldSchema(z.string()),
  references: briefFieldSchema(z.array(z.string())),
  deadline: briefFieldSchema(z.string()),
  budget: briefFieldSchema(
    z.object({
      amount: z.number().nullable(),
      currency: z.string().nullable(),
      pricingModel: z.enum(["fixed", "hourly", "milestone", "unspecified"]),
    })
  ),
  technicalRequirements: briefFieldSchema(z.string()),
  softwareOrTools: briefFieldSchema(z.array(z.string())),
  revisionPolicy: briefFieldSchema(z.string()),
  communicationRequirements: briefFieldSchema(z.string()),
  acceptanceCriteria: briefFieldSchema(z.array(z.string())),
  completenessScore: z.number().int().min(0).max(100),
  readinessStatus: z.enum([
    "incomplete_draft",
    "needs_clarification",
    "ready_to_publish",
    "locked",
  ]),
  missingFields: z.array(z.string()),
  clarificationQuestions: z.array(clarificationQuestionSchema),
  aiInsights: z
    .object({
      requirementAnalysis: z.string().default(""),
      riskIdentification: z.array(z.string()).default([]),
      freelancerSkillMatching: z.array(z.string()).default([]),
      assignmentSuggestions: z.array(z.string()).default([]),
      actionableRecommendations: z.array(z.string()).default([]),
    })
    .optional(),
});

export type StructuredBriefV2 = z.infer<typeof structuredBriefV2Schema>;

export const structureBriefRequestSchema = z.object({
  projectId: z.string().uuid().optional(),
  rawInstructions: z.string().min(10, "Please enter at least 10 characters of instructions."),
  categoryHint: z.string().optional(),
});

export const refineBriefRequestSchema = z.object({
  projectId: z.string().uuid().optional(),
  currentBrief: structuredBriefV2Schema,
  clarificationAnswers: z.array(
    z.object({
      questionId: z.string(),
      field: z.string().optional(),
      answer: z.string().min(1),
    })
  ),
});
