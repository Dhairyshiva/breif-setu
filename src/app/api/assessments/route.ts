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
    const skill = searchParams.get("skill");
    const difficulty = searchParams.get("difficulty");

    let query = auth.ctx.supabase
      .from("assessments")
      .select(
        "id, community_id, title, description, skill_tags, difficulty, time_limit_minutes, passing_score, questions, created_by, is_published, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(50);

    if (skill) query = query.contains("skill_tags", [skill]);
    if (difficulty) query = query.eq("difficulty", difficulty);

    const { data, error } = await query;
    if (error) return fail("BAD_REQUEST", error.message, 400);

    const sanitized = (data ?? []).map((item) => ({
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
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = createAssessmentSchema.parse(body);

    const { data, error } = await auth.ctx.supabase
      .from("assessments")
      .insert({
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
