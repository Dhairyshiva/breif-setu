import { z } from 'zod';

export const AssessmentTrackSchema = z.enum([
  'video_editing',
  'graphic_design',
  'logo_design',
  'social_media_content',
]);

export const AssessmentSkillLevelSchema = z.enum([
  'beginner',
  'intermediate',
  'senior',
]);

export const ResultTierSchema = z.enum([
  'beginner_verified',
  'agency_ready_verified',
  'senior_verified',
  'developing',
  'not_ready',
]);

export const DimensionBandSchema = z.enum([
  'poor',
  'developing',
  'agency_ready',
  'exceptional',
]);

export const RubricDimensionSchema = z.object({
  dimension_id: z.string().min(1),
  dimension_name: z.string().min(1),
  max_points: z.number().min(1),
  is_critical: z.boolean(),
  critical_floor_points: z.number().min(0),
  description: z.string().min(1),
});

export const QuestionTypeSchema = z.enum([
  'mcq',
  'short_answer_exact',
  'practical_task',
]);

export const AssessmentQuestionSchema = z.object({
  id: z.string().min(1),
  skill: z.string().min(1),
  type: QuestionTypeSchema,
  difficulty: AssessmentSkillLevelSchema,
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).optional(),
  expected_answer: z.string().optional(),
  evaluation_criteria: z.array(z.string().min(1)).min(1),
  max_points: z.number().positive(),
});

export const AssessmentDefinitionSchema = z.object({
  assessment_id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  track: AssessmentTrackSchema,
  skill_level: AssessmentSkillLevelSchema,
  passing_threshold: z.number().int().min(0).max(100).default(75),
  questions: z.array(AssessmentQuestionSchema).min(1),
});

export const GenerateAssessmentInputSchema = z.object({
  assessment_id: z.string().optional(),
  agency_requirements: z.string().trim().min(10).max(20000),
  track: AssessmentTrackSchema,
  required_skills: z.array(z.string().trim().min(1)).min(1),
  skill_level: AssessmentSkillLevelSchema,
  rubric_dimensions: z.array(RubricDimensionSchema).min(1),
  passing_threshold: z.number().int().min(0).max(100).default(75),
  question_count: z.number().int().min(1).max(15).default(5),
});

export const SubmissionAnswerSchema = z.object({
  question_id: z.string().min(1),
  response: z.string(),
});

export const EvaluateSubmissionInputSchema = z.object({
  assessment: AssessmentDefinitionSchema,
  rubric_dimensions: z.array(RubricDimensionSchema).min(1),
  submission_id: z.string().nullable().optional(),
  freelancer_id: z.string().nullable().optional(),
  answers: z.array(SubmissionAnswerSchema).min(1),
  export_metadata: z.record(z.string(), z.unknown()).optional(),
  disputed: z.boolean().optional().default(false),
  dispute_reason: z.string().trim().max(2000).optional(),
});

export const DimensionScoreSchema = z.object({
  dimension_id: z.string().min(1),
  dimension_name: z.string().min(1),
  max_points: z.number().min(1),
  awarded_points: z.number().min(0),
  is_critical: z.boolean(),
  critical_floor_points: z.number().min(0),
  band: DimensionBandSchema,
  evidence_note: z.string().min(1),
});

export const FeedbackGapSchema = z.object({
  dimension_name: z.string().min(1),
  issue: z.string().min(1),
  how_to_fix: z.string().min(1),
});

export const AssessmentFeedbackSchema = z.object({
  summary: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1),
  gaps: z.array(FeedbackGapSchema),
  actionable_next_steps: z.array(z.string().min(1)).min(1),
  retake_eligible_after_days: z.number().int().min(0).optional(),
});

/**
 * AI-only qualitative + dimension observation output.
 * Overall score, critical_floor_failed, passed, result_tier, and passing_threshold
 * are computed deterministically in scorer.ts.
 */
export const AIGradingHelperOutputSchema = z.object({
  dimension_assessments: z
    .array(
      z.object({
        dimension_id: z.string().min(1),
        awarded_points: z.number().min(0),
        band: DimensionBandSchema,
        evidence_note: z.string().min(1),
      })
    )
    .min(1),
  feedback: AssessmentFeedbackSchema,
  borderline_or_unclear: z.boolean(),
});

export const ObjectiveQuestionResultSchema = z.object({
  question_id: z.string().min(1),
  type: QuestionTypeSchema,
  is_objective: z.boolean(),
  earned: z.number().nonnegative(),
  max: z.number().nonnegative(),
  matched: z.boolean().nullable(),
});

export const SkillAssessmentEvaluationSchema = z.object({
  assessment_id: z.string().min(1),
  submission_id: z.string().nullable().optional(),
  freelancer_id: z.string().nullable().optional(),
  track: AssessmentTrackSchema,
  skill_level: AssessmentSkillLevelSchema,
  passing_threshold: z.number().int().min(0).max(100),
  overall_score: z.number().min(0).max(100),
  critical_floor_failed: z.boolean(),
  passed: z.boolean(),
  result_tier: ResultTierSchema,
  badge_awarded: z.string().nullable().optional(),
  dimension_scores: z.array(DimensionScoreSchema).min(1),
  feedback: AssessmentFeedbackSchema,
  objective_score: z.object({
    earned: z.number().nonnegative(),
    max: z.number().nonnegative(),
    percentage: z.number().min(0).max(100),
    breakdown: z.array(ObjectiveQuestionResultSchema),
  }),
  requires_human_review: z.boolean(),
  dispute_status: z.enum(['none', 'pending_human_review']),
  disclaimer: z.string().min(1),
});

export type AssessmentTrack = z.infer<typeof AssessmentTrackSchema>;
export type AssessmentSkillLevel = z.infer<typeof AssessmentSkillLevelSchema>;
export type RubricDimension = z.infer<typeof RubricDimensionSchema>;
export type AssessmentQuestion = z.infer<typeof AssessmentQuestionSchema>;
export type AssessmentDefinition = z.infer<typeof AssessmentDefinitionSchema>;
export type GenerateAssessmentInput = z.infer<typeof GenerateAssessmentInputSchema>;
export type EvaluateSubmissionInput = z.infer<typeof EvaluateSubmissionInputSchema>;
export type AIGradingHelperOutput = z.infer<typeof AIGradingHelperOutputSchema>;
export type DimensionScore = z.infer<typeof DimensionScoreSchema>;
export type ObjectiveQuestionResult = z.infer<typeof ObjectiveQuestionResultSchema>;
export type SkillAssessmentEvaluation = z.infer<typeof SkillAssessmentEvaluationSchema>;