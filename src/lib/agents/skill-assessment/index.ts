import { generateText } from "ai";
import { z } from "zod";
import { getLanguageModel } from "@/lib/ai/provider";
import {
  generateAssessmentInputSchema,
  generatedQuestionSchema,
  type GeneratedQuestion,
  type RubricCriterion,
} from "./schema";
import { scoreSubmissionDeterministically } from "./scorer";

function extractJsonObject(raw: string): unknown {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object found in AI response");
  return JSON.parse(cleaned.slice(start, end + 1));
}

const aiQuestionsResponseSchema = z.object({
  questions: z.array(generatedQuestionSchema),
});

const aiFeedbackResponseSchema = z.object({
  subjectiveFeedback: z.string(),
  strengths: z.array(z.string()),
  improvementAreas: z.array(
    z.object({
      issue: z.string(),
      howToFix: z.string(),
    })
  ),
});

export async function generateSkillAssessment(
  input: z.infer<typeof generateAssessmentInputSchema>
) {
  const llm = getLanguageModel();
  if (llm) {
    try {
      const { text } = await generateText({
        model: llm.model,
        maxOutputTokens: 4096,
        system: [
          "You are BRIEFSETU's Skill Assessment Designer.",
          "Return ONLY valid JSON: { \"questions\": [ { id, type: 'mcq'|'short_answer'|'practical', skill, difficulty: 'beginner'|'intermediate'|'advanced', prompt, options?: string[], correctAnswer?: string, evaluationCriteria, points } ] }.",
          "Generate practical, job-relevant questions/tasks aligned with the agency's requirements and rubric.",
        ].join("\n"),
        prompt: JSON.stringify(input),
      });
      const object = aiQuestionsResponseSchema.parse(extractJsonObject(text));

      return {
        questions: object.questions.slice(0, input.questionCount),
        passingThreshold: input.passingThreshold,
        rubric: input.rubric,
        aiMode: "llm" as const,
      };
    } catch {
      // Fall through to deterministic template
    }
  }

  const ptsEach = Math.max(10, Math.round(100 / input.questionCount));
  const questions: GeneratedQuestion[] = [];
  for (let i = 0; i < input.questionCount; i++) {
    const skill = input.requiredSkills[i % input.requiredSkills.length];
    const criterion = input.rubric[i % input.rubric.length];
    if (i % 2 === 0) {
      questions.push({
        id: `q_${i + 1}`,
        type: "mcq",
        skill,
        difficulty: input.desiredSkillLevel,
        prompt: `[${skill}] Which practice best satisfies "${criterion.criterion}" for: ${input.agencyRequirements.slice(0, 100)}?`,
        options: [
          `Follow ${criterion.criterion} standards with verified deliverables`,
          "Skip validation and deliver unreviewed drafts",
          "Ignore agency brief constraints",
        ],
        correctAnswer: `Follow ${criterion.criterion} standards with verified deliverables`,
        evaluationCriteria: criterion.description || criterion.criterion,
        points: ptsEach,
      });
    } else {
      questions.push({
        id: `q_${i + 1}`,
        type: "short_answer",
        skill,
        difficulty: input.desiredSkillLevel,
        prompt: `[${skill}] Outline your step-by-step approach to deliver "${criterion.criterion}" (${criterion.description || "production quality"}).`,
        evaluationCriteria: criterion.description || criterion.criterion,
        points: ptsEach,
      });
    }
  }

  return {
    questions,
    passingThreshold: input.passingThreshold,
    rubric: input.rubric,
    aiMode: "deterministic_fallback" as const,
  };
}

export async function evaluateSkillSubmission(params: {
  questions: GeneratedQuestion[];
  rubric: RubricCriterion[];
  answers: Record<string, string>;
  passingThreshold: number;
  disputed: boolean;
}) {
  const deterministic = scoreSubmissionDeterministically(
    params.questions,
    params.rubric,
    params.answers,
    params.passingThreshold
  );

  const disclaimer =
    "This AI-assisted evaluation measures performance on the submitted tasks against the agency rubric. It does not perfectly verify overall professional ability; agencies can perform human review.";

  const llm = getLanguageModel();
  let qualitative = {
    subjectiveFeedback: deterministic.passed
      ? "Submission meets the agency rubric threshold."
      : "Submission scored below the passing threshold on objective/practical checks.",
    strengths: deterministic.questionBreakdown
      .filter((b) => b.matched)
      .map((b) => `Demonstrated competence in ${b.skill} (${b.awardedPoints}/${b.maxPoints} pts).`),
    improvementAreas: deterministic.questionBreakdown
      .filter((b) => !b.matched)
      .map((b) => ({
        issue: `Missed requirements for ${b.skill} (${b.questionId}).`,
        howToFix: "Review the rubric criteria and provide concrete, verifiable details.",
      })),
  };

  if (llm) {
    try {
      const { text } = await generateText({
        model: llm.model,
        maxOutputTokens: 4096,
        system:
          "Return ONLY valid JSON: { \"subjectiveFeedback\": string, \"strengths\": string[], \"improvementAreas\": [{ \"issue\": string, \"howToFix\": string }] }. Provide thorough, constructive, context-aware explanations. Do NOT invent or override the numeric score.",
        prompt: JSON.stringify({
          deterministic,
          questions: params.questions.map((q) => ({ id: q.id, skill: q.skill, prompt: q.prompt })),
          answers: params.answers,
        }),
      });
      qualitative = aiFeedbackResponseSchema.parse(extractJsonObject(text));
    } catch {
      // Keep deterministic qualitative feedback
    }
  }

  return {
    objectiveScore: deterministic.objectiveScore,
    maxScore: deterministic.maxScore,
    percentage: deterministic.percentage,
    passingThreshold: params.passingThreshold,
    passed: deterministic.passed,
    criticalFloorFailed: deterministic.criticalFloorFailed,
    questionBreakdown: deterministic.questionBreakdown,
    ...qualitative,
    requiresHumanReview: params.disputed || !deterministic.passed,
    disputeStatus: params.disputed ? "pending_human_review" : "none",
    disclaimer,
  };
}
