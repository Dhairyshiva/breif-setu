import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { createAssessmentSchema } from "@/lib/validations/assessments";
import { ok, fail, handleApiError } from "@/lib/api/response";

function sanitizeQuestions(questions: unknown, isCreator: boolean) {
  if (!Array.isArray(questions) || isCreator) return questions;
  return questions.map((q) => {
    if (q && typeof q === "object") {
      const { correctAnswer: _omit, ...rest } = q as Record<string, unknown>;
      return rest;
    }
    return q;
  });
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(req.url);
    if (searchParams.has("submissions") && auth.ctx.role === "agency") {
      const { data, error } = await auth.ctx.supabase
        .from("test_submissions")
        .select(
          "id,assessment_id,submitted_at,answers,assessments!inner(created_by,title,skill_tags),users(full_name,email),assessment_results(score,feedback)",
        )
        .eq("assessments.created_by", auth.ctx.userId)
        .order("submitted_at", { ascending: false });
      if (error) return fail("BAD_REQUEST", error.message, 400);
      return ok(
        (data ?? []).map((row: any) => {
          const result = Array.isArray(row.assessment_results)
            ? row.assessment_results[0]
            : row.assessment_results;
          return {
            id: row.id,
            assessmentId: row.assessment_id,
            assessmentTitle: row.assessments.title,
            freelancerName: row.users?.full_name,
            freelancerEmail: row.users?.email,
            skillsEvaluated: row.assessments.skill_tags ?? [],
            submittedAt: row.submitted_at,
            status: result?.feedback?.decision ?? "submitted",
            score: result?.score,
            reviewerComments: result?.feedback?.reviewerComments,
            aiFeedback: result?.feedback?.summary,
            submissionText: Object.values(row.answers ?? {}).join("\n\n"),
          };
        }),
      );
    }
    const skill = searchParams.get("skill");
    const difficulty = searchParams.get("difficulty");

    const supportsInvites =
      auth.ctx.role === "agency" ||
      (await auth.ctx.supabase.from("assessments").select("invited_ids").limit(0)).error?.code !== "42703";
    let query = auth.ctx.supabase
      .from("assessments")
      .select(
        "id, community_id, title, description, skill_tags, difficulty, time_limit_minutes, passing_score, questions, created_by, is_published, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(50);

    if (skill) query = query.contains("skill_tags", [skill]);
    query =
      auth.ctx.role === "agency"
        ? query.eq("created_by", auth.ctx.userId)
        : !supportsInvites
          ? query.eq("is_published", true)
          : query.eq("is_published", true).or("invited_ids.eq.{},invited_ids.cs.{" + auth.ctx.userId + "}");
    if (difficulty) query = query.eq("difficulty", difficulty);

    const { data, error } = await query;
    if (error) return fail("BAD_REQUEST", error.message, 400);

    const { data: groups } = await auth.ctx.supabase
      .from("community_memberships")
      .select("community_id")
      .eq("user_id", auth.ctx.userId);
    const sanitized = (data ?? [])
      .filter(
        (row) =>
          auth.ctx.role === "agency" ||
          !row.community_id ||
          groups?.some((group) => group.community_id === row.community_id),
      )
      .map((item) => ({
        ...item,
        questions: sanitizeQuestions(item.questions, item.created_by === auth.ctx.userId),
      }));

    return ok(sanitized);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = createAssessmentSchema.parse(body);

    if (parsed.communityId) {
      const { data: owned } = await auth.ctx.supabase
        .from("communities")
        .select("id")
        .eq("id", parsed.communityId)
        .eq("created_by", auth.ctx.userId)
        .maybeSingle();
      if (!owned) return fail("FORBIDDEN", "Select a community you manage.", 403);
    }
    const { data, error } = await auth.ctx.supabase
      .from("assessments")
      .insert({
        ...(parsed.invitedIds?.length ? { invited_ids: parsed.invitedIds } : {}),
        community_id: parsed.communityId ?? null,
        title: parsed.title,
        description: parsed.description,
        skill_tags: parsed.skillTags,
        difficulty: parsed.difficulty,
        time_limit_minutes: parsed.timeLimitMinutes ?? null,
        passing_score: parsed.passingScore,
        questions: parsed.questions,
        created_by: auth.ctx.userId,
        is_published: parsed.isPublished,
      })
      .select("*")
      .single();

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
