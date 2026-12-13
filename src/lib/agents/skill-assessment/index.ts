import { generateStructuredObject } from '@/lib/ai/client';
import {
  buildEvaluateSubmissionPrompt,
  buildGenerateAssessmentPrompt,
  SKILL_ASSESSMENT_SYSTEM_PROMPT,
} from './prompts';
import {
  AIGradingHelperOutputSchema,
  AssessmentDefinitionSchema,
  type AssessmentDefinition,
  type EvaluateSubmissionInput,
  type GenerateAssessmentInput,
  type SkillAssessmentEvaluation,
} from './schema';
import {
  ASSESSMENT_ABILITY_DISCLAIMER,
  computeRubricEvaluation,
  scoreObjectiveQuestions,
} from './scorer';

/**
 * Agent 2 (Generation): Generates a job-relevant skill assessment aligned to
 * track, skill_level, required_skills, and rubric_dimensions.
 */
export async function generateSkillAssessment(
  input: GenerateAssessmentInput
): Promise<AssessmentDefinition> {
  const generated = await generateStructuredObject({
    schema: AssessmentDefinitionSchema,
    system: SKILL_ASSESSMENT_SYSTEM_PROMPT,
    prompt: buildGenerateAssessmentPrompt(input),
    temperature: 0.2,
  });

  return {
    ...generated,
    assessment_id: input.assessment_id ?? generated.assessment_id,
    track: input.track,
    skill_level: input.skill_level,
    passing_threshold: input.passing_threshold,
  };
}

/**
 * Agent 2 (Evaluation): Separates deterministic objective scoring and deterministic
 * rubric/threshold/floor math from AI qualitative feedback, with dispute & human-review support.
 */
export async function evaluateSkillSubmission(
  input: EvaluateSubmissionInput
): Promise<SkillAssessmentEvaluation> {
  const objectiveSummary = scoreObjectiveQuestions(input.assessment, input.answers);

  const aiHelper = await generateStructuredObject({
    schema: AIGradingHelperOutputSchema,
    system: SKILL_ASSESSMENT_SYSTEM_PROMPT,
    prompt: buildEvaluateSubmissionPrompt(input, objectiveSummary),
    temperature: 0.1,
  });

  const decision = computeRubricEvaluation({
    rubric_dimensions: input.rubric_dimensions,
    ai_assessments: aiHelper.dimension_assessments,
    passing_threshold: input.assessment.passing_threshold,
    skill_level: input.assessment.skill_level,
    track: input.assessment.track,
    disputed: Boolean(input.disputed),
    borderline_or_unclear: aiHelper.borderline_or_unclear,
  });

  return {
    assessment_id: input.assessment.assessment_id,
    submission_id: input.submission_id ?? null,
    freelancer_id: input.freelancer_id ?? null,
    track: input.assessment.track,
    skill_level: input.assessment.skill_level,
    passing_threshold: input.assessment.passing_threshold,
    overall_score: decision.overall_score,
    critical_floor_failed: decision.critical_floor_failed,
    passed: decision.passed,
    result_tier: decision.result_tier,
    badge_awarded: decision.badge_awarded,
    dimension_scores: decision.dimension_scores,
    feedback: aiHelper.feedback,
    objective_score: {
      earned: objectiveSummary.earned,
      max: objectiveSummary.max,
      percentage: objectiveSummary.percentage,
      breakdown: objectiveSummary.breakdown,
    },
    requires_human_review: decision.requires_human_review,
    dispute_status: decision.dispute_status,
    disclaimer: ASSESSMENT_ABILITY_DISCLAIMER,
  };
}

export * from './schema';
export {
  ASSESSMENT_ABILITY_DISCLAIMER,
  computeRubricEvaluation,
  scoreObjectiveQuestions,
} from './scorer';