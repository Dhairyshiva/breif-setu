import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { submitAssessmentSchema } from "@/lib/validations/assessments";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth(["freelancer"]);
    if (auth.error) return auth.error;

    const { id: assessmentId } = await context.params;
    const body = await req.json();
    const parsed = submitAssessmentSchema.parse(body);

    const { supabase, userId } = auth.ctx;

    const { data: published } = await supabase
      .from("assessments")
      .select("*")
      .eq("id", assessmentId)
      .eq("is_published", true)
      .maybeSingle();
    if (!published || (published.invited_ids?.length && !published.invited_ids.includes(userId)))
      return fail("FORBIDDEN", "Assessment unavailable", 403);
    if (auth.ctx.role === "freelancer" && published.community_id) {
      const { data: member } = await auth.ctx.supabase
        .from("community_memberships")
        .select("id")
        .eq("community_id", published.community_id)
        .eq("user_id", auth.ctx.userId)
        .maybeSingle();
      if (!member) return fail("FORBIDDEN", "Community membership required", 403);
    }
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

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;
    const { supabase, userId } = auth.ctx;
    const { id } = await context.params;
    const { submissionId, score, status, note } = await req.json();
    if (
      !Number.isFinite(score) ||
      score < 0 ||
      score > 100 ||
      !["passed", "not_passed", "under_review"].includes(status) ||
      typeof note !== "string" ||
      note.length > 8000
    )
      return fail("BAD_REQUEST", "Choose a review decision and enter a score from 0 to 100.", 400);
    const { data: row } = await supabase
      .from("test_submissions")
      .select("id,freelancer_id,assessments!inner(created_by),assessment_results(feedback)")
      .eq("assessments.created_by", userId)
      .eq("assessment_id", id)
      .eq("id", submissionId)
      .maybeSingle();
    if (!row) return fail("FORBIDDEN", "Submission unavailable", 403);
    const previous = Array.isArray(row.assessment_results) ? row.assessment_results[0] : row.assessment_results;
    const { error } = await supabase.from("assessment_results").upsert(
      {
        submission_id: row.id,
        assessment_id: id,
        freelancer_id: row.freelancer_id,
        score,
        max_score: 100,
        passed: status === "passed",
        evaluated_at: new Date().toISOString(),
        feedback: { ...previous?.feedback, decision: status, reviewerComments: note },
      },
      { onConflict: "submission_id" },
    );
    if (error?.code === "42501")
      return fail("FORBIDDEN", "Review not saved. Apply the assessment owner policy migration.", 403);
    if (error) return fail("BAD_REQUEST", error.message, 400);
    return ok({ saved: true });
  } catch (e) {
    return handleApiError(e);
  }
}
