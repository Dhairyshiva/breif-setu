import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { submitAssessmentSchema } from "@/lib/validations/assessments";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth(["freelancer"]);
    if (auth.error) return auth.error;

    const { id: assessmentId } = await context.params;
    const body = await req.json();
    const parsed = submitAssessmentSchema.parse(body);

    const { supabase, userId } = auth.ctx;

    const { data: submission, error: subError } = await supabase
      .from("test_submissions")
      .insert({
        assessment_id: assessmentId,
        freelancer_id: userId,
        answers: parsed.answers,
      })
      .select("*")
      .single();

    if (subError || !submission) {
      return fail("BAD_REQUEST", subError?.message ?? "Failed to submit assessment.", 400);
    }

    const { data: result } = await supabase
      .from("assessment_results")
      .select("*")
      .eq("submission_id", submission.id)
      .single();

    return ok({ submission, result: result ?? null }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
