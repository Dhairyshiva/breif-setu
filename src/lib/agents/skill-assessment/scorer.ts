import type {
  AIGradingHelperOutput,
  AssessmentDefinition,
  AssessmentQuestion,
  AssessmentSkillLevel,
  AssessmentTrack,
  DimensionScore,
  ObjectiveQuestionResult,
  RubricDimension,
} from './schema';

export const ASSESSMENT_ABILITY_DISCLAIMER =
  'This assessment provides structured screening signals aligned to the agency rubric. It does not perfectly verify overall professional ability, and borderline or disputed results should undergo human review.';

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function isObjectiveType(type: AssessmentQuestion['type']): boolean {
  return type === 'mcq' || type === 'short_answer_exact';
}

function gradeObjectiveQuestion(
  question: AssessmentQuestion,
  rawResponse: string | undefined
): boolean {
  if (!rawResponse || !question.expected_answer) {
    return false;
  }

  const normalizedResponse = normalizeText(rawResponse);
  const normalizedExpected = normalizeText(question.expected_answer);

  if (normalizedResponse === normalizedExpected) {
    return true;
  }

  if (question.type === 'mcq' && question.options && question.options.length > 0) {
    const expectedIndex = question.options.findIndex(
      (opt) => normalizeText(opt) === normalizedExpected
    );
    if (expectedIndex >= 0) {
      const letter = String.fromCharCode(97 + expectedIndex);
      if (normalizedResponse === letter || normalizedResponse === `${letter})`) {
        return true;
      }
    }
  }

  return false;
}

export interface DeterministicObjectiveSummary {
  earned: number;
  max: number;
  percentage: number;
  has_objective_questions: boolean;
  breakdown: ObjectiveQuestionResult[];
}

/**
 * Deterministically grades all objective questions ('mcq' and 'short_answer_exact').
 */
export function scoreObjectiveQuestions(
  assessment: AssessmentDefinition,
  answers: Array<{ question_id: string; response: string }>
): DeterministicObjectiveSummary {
  const answerMap = new Map<string, string>();
  for (const ans of answers) {
    answerMap.set(ans.question_id, ans.response);
  }

  let earned = 0;
  let max = 0;
  let has_objective_questions = false;
  const breakdown: ObjectiveQuestionResult[] = [];

  for (const question of assessment.questions) {
    const objective = isObjectiveType(question.type) && Boolean(question.expected_answer);

    if (!objective) {
      breakdown.push({
        question_id: question.id,
        type: question.type,
        is_objective: false,
        earned: 0,
        max: question.max_points,
        matched: null,
      });
      continue;
    }

    has_objective_questions = true;
    max += question.max_points;

    const matched = gradeObjectiveQuestion(question, answerMap.get(question.id));
    const questionEarned = matched ? question.max_points : 0;
    earned += questionEarned;

    breakdown.push({
      question_id: question.id,
      type: question.type,
      is_objective: true,
      earned: questionEarned,
      max: question.max_points,
      matched,
    });
  }

  const percentage = max > 0 ? Math.round((earned / max) * 10000) / 100 : 0;

  return {
    earned,
    max,
    percentage,
    has_objective_questions,
    breakdown,
  };
}

/**
 * Deterministically merges rubric definitions with AI dimension assessments,
 * clamping awarded_points to [0, max_points], and computes overall_score,
 * critical_floor_failed, passed, result_tier, and human-review flags per
 * developer-handoff.md Section 2.2.
 */
export function computeRubricEvaluation(params: {
  rubric_dimensions: RubricDimension[];
  ai_assessments: AIGradingHelperOutput['dimension_assessments'];
  passing_threshold: number;
  skill_level: AssessmentSkillLevel;
  track: AssessmentTrack;
  disputed: boolean;
  borderline_or_unclear: boolean;
}): {
  dimension_scores: DimensionScore[];
  overall_score: number;
  critical_floor_failed: boolean;
  passed: boolean;
  result_tier: 'beginner_verified' | 'agency_ready_verified' | 'senior_verified' | 'developing' | 'not_ready';
  badge_awarded: string | null;
  requires_human_review: boolean;
  dispute_status: 'none' | 'pending_human_review';
} {
  const byId = new Map(params.ai_assessments.map((a) => [a.dimension_id, a]));

  const dimension_scores: DimensionScore[] = params.rubric_dimensions.map((dim) => {
    const assessed = byId.get(dim.dimension_id);
    const rawPoints = assessed?.awarded_points ?? 0;
    const clampedPoints = Math.min(dim.max_points, Math.max(0, rawPoints));

    return {
      dimension_id: dim.dimension_id,
      dimension_name: dim.dimension_name,
      max_points: dim.max_points,
      awarded_points: clampedPoints,
      is_critical: dim.is_critical,
      critical_floor_points: dim.critical_floor_points,
      band: assessed?.band ?? 'developing',
      evidence_note:
        assessed?.evidence_note ?? 'Pending reviewer observation for this rubric dimension.',
    };
  });

  const totalAwarded = dimension_scores.reduce((sum, d) => sum + d.awarded_points, 0);
  const totalMax = dimension_scores.reduce((sum, d) => sum + d.max_points, 0);
  const overall_score =
    totalMax > 0 ? Math.round((totalAwarded / totalMax) * 10000) / 100 : 0;

  const critical_floor_failed = dimension_scores.some(
    (d) => d.is_critical && d.awarded_points < d.critical_floor_points
  );

  const passed = overall_score >= params.passing_threshold && !critical_floor_failed;

  let result_tier:
    | 'beginner_verified'
    | 'agency_ready_verified'
    | 'senior_verified'
    | 'developing'
    | 'not_ready';
  let badge_awarded: string | null = null;

  if (passed) {
    if (params.skill_level === 'senior') {
      result_tier = 'senior_verified';
      badge_awarded = `${params.track}_senior_verified`;
    } else if (params.skill_level === 'intermediate') {
      result_tier = 'agency_ready_verified';
      badge_awarded = `${params.track}_agency_ready_verified`;
    } else {
      result_tier = 'beginner_verified';
      badge_awarded = `${params.track}_beginner_verified`;
    }
  } else {
    result_tier = overall_score >= Math.max(40, params.passing_threshold - 20)
      ? 'developing'
      : 'not_ready';
  }

  const isNearThreshold = Math.abs(overall_score - params.passing_threshold) <= 5;
  const requires_human_review =
    params.disputed || params.borderline_or_unclear || isNearThreshold;

  return {
    dimension_scores,
    overall_score,
    critical_floor_failed,
    passed,
    result_tier,
    badge_awarded,
    requires_human_review,
    dispute_status: params.disputed ? 'pending_human_review' : 'none',
  };
}