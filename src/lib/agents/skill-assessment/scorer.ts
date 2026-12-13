import type { GeneratedQuestion, RubricCriterion } from "./schema";

export interface DeterministicScoreResult {
  objectiveScore: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  criticalFloorFailed: boolean;
  questionBreakdown: Array<{
    questionId: string;
    skill: string;
    awardedPoints: number;
    maxPoints: number;
    matched: boolean;
  }>;
}

export function scoreSubmissionDeterministically(
  questions: GeneratedQuestion[],
  rubric: RubricCriterion[],
  answers: Record<string, string>,
  passingThreshold: number
): DeterministicScoreResult {
  let objectiveScore = 0;
  let maxScore = 0;
  const questionBreakdown: DeterministicScoreResult["questionBreakdown"] = [];

  for (const q of questions) {
    const pts = q.points ?? 25;
    maxScore += pts;
    const given = (answers[q.id] ?? "").trim();

    let awarded = 0;
    let matched = false;
    if (q.correctAnswer) {
      matched = given.toLowerCase() === q.correctAnswer.trim().toLowerCase();
      awarded = matched ? pts : 0;
    } else if (given.length >= 25) {
      // Practical/short-answer baseline credit for substantive response; human review refines
      awarded = Math.round(pts * 0.75);
      matched = true;
    }

    objectiveScore += awarded;
    questionBreakdown.push({
      questionId: q.id,
      skill: q.skill,
      awardedPoints: awarded,
      maxPoints: pts,
      matched,
    });
  }

  const percentage = maxScore > 0 ? Math.round((objectiveScore / maxScore) * 100) : 0;

  let criticalFloorFailed = false;
  for (const r of rubric) {
    if (r.isCritical && percentage < r.criticalFloorPoints) {
      criticalFloorFailed = true;
    }
  }

  const passed = percentage >= passingThreshold && !criticalFloorFailed;

  return {
    objectiveScore,
    maxScore,
    percentage,
    passed,
    criticalFloorFailed,
    questionBreakdown,
  };
}
