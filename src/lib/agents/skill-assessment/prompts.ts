import type {
  EvaluateSubmissionInput,
  GenerateAssessmentInput,
} from './schema';
import type { DeterministicObjectiveSummary } from './scorer';

export const SKILL_ASSESSMENT_SYSTEM_PROMPT = `You are BRIEFSETU's Skill Assessment Agent.

RULES:
1. Generate job-relevant questions and practical tasks aligned to the agency's requirements, track, skill_level, and rubric_dimensions.
2. Prefer objective questions ('mcq' or 'short_answer_exact') with unambiguous expected_answer values wherever possible, alongside practical tasks.
3. NEVER alter the agency's passing_threshold.
4. When grading submissions, cite concrete evidence_note observations from the freelancer's answers/metadata, score strictly within [0, max_points], and never claim a test perfectly verifies overall professional ability.`;

export function buildGenerateAssessmentPrompt(input: GenerateAssessmentInput): string {
  return `Create a ${input.question_count}-question skill assessment for track "${input.track}" at level "${input.skill_level}".

AGENCY REQUIREMENTS:
"""
${input.agency_requirements}
"""

REQUIRED SKILLS: ${input.required_skills.join(', ')}
PASSING THRESHOLD (immutable): ${input.passing_threshold}%

RUBRIC DIMENSIONS:
${JSON.stringify(input.rubric_dimensions, null, 2)}

INSTRUCTIONS:
- Use sequential question ids ("q1", "q2", ...).
- For "mcq" questions, include 4 options and set expected_answer to the exact text of the correct option.
- For "short_answer_exact" questions, set expected_answer to a concise canonical answer.
- For "practical_task" questions, omit expected_answer and provide clear evaluation_criteria.
- Set passing_threshold to exactly ${input.passing_threshold}.`;
}

export function buildEvaluateSubmissionPrompt(
  input: EvaluateSubmissionInput,
  objectiveSummary: DeterministicObjectiveSummary
): string {
  const answerMap = new Map(input.answers.map((a) => [a.question_id, a.response]));

  const items = input.assessment.questions.map((q) => {
    const scoreInfo = objectiveSummary.breakdown.find((b) => b.question_id === q.id);
    return {
      question_id: q.id,
      type: q.type,
      skill: q.skill,
      prompt: q.prompt,
      evaluation_criteria: q.evaluation_criteria,
      freelancer_response: answerMap.get(q.id) ?? '',
      deterministic_objective_result: scoreInfo?.is_objective
        ? { earned: scoreInfo.earned, max: scoreInfo.max, matched: scoreInfo.matched }
        : 'subjective_or_practical_task',
    };
  });

  return `Assess each rubric dimension and produce structured, actionable feedback.

IMPORTANT:
- Objective questions have already been graded deterministically (${objectiveSummary.earned}/${objectiveSummary.max} = ${objectiveSummary.percentage}%).
- Score each dimension in rubric_dimensions within [0, max_points] and cite concrete evidence_note observations.
- Populate feedback.summary, feedback.strengths, feedback.gaps (dimension_name, issue, how_to_fix), and feedback.actionable_next_steps.
- Set borderline_or_unclear to true if any practical_task response or export metadata is ambiguous or requires human reviewer verification.

RUBRIC DIMENSIONS:
${JSON.stringify(input.rubric_dimensions, null, 2)}

EXPORT METADATA (if provided):
${JSON.stringify(input.export_metadata ?? {}, null, 2)}

QUESTIONS & RESPONSES:
${JSON.stringify(items, null, 2)}${
    input.disputed
      ? `\nDISPUTE REASON:\n${input.dispute_reason ?? 'Result disputed; human review requested.'}`
      : ''
  }`;
}