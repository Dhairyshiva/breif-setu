import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const { data, error } = await auth.ctx.supabase
      .from("assessments")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      return fail("NOT_FOUND", "Assessment not found.", 404);
    }

    const isCreator = data.created_by === auth.ctx.userId;
    const questions =
      Array.isArray(data.questions) && !isCreator
        ? data.questions.map((q: Record<string, unknown>) => {
            const { correctAnswer: _omit, ...rest } = q;
            return rest;
          })
        : data.questions;

    return ok({ ...data, questions });
  } catch (error) {
    return handleApiError(error);
  }
}
