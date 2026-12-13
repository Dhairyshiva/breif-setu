import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { evaluateSubmissionInputSchema } from "@/lib/agents/skill-assessment/schema";
import { evaluateSkillSubmission } from "@/lib/agents/skill-assessment";
import { ok, handleApiError } from "@/lib/api/response";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = evaluateSubmissionInputSchema.parse(body);

    const evaluation = await evaluateSkillSubmission({
      questions: parsed.questions,
      rubric: parsed.rubric,
      answers: parsed.answers,
      passingThreshold: parsed.passingThreshold,
      disputed: parsed.disputed,
    });

    return ok(evaluation);
  } catch (error) {
    return handleApiError(error);
  }
}
