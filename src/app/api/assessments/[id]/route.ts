import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const { data, error } = await auth.ctx.supabase.from("assessments").select("*").eq("id", id).single();

    if (error || !data) {
      return fail("NOT_FOUND", "Assessment not found.", 404);
    }

    const isCreator = data.created_by === auth.ctx.userId;
    if (
      !isCreator &&
      (!data.is_published || (data.invited_ids?.length && !data.invited_ids.includes(auth.ctx.userId)))
    )
      return fail("FORBIDDEN", "Assessment unavailable", 403);
    if (!isCreator) delete data.invited_ids;
    if (auth.ctx.role === "freelancer" && data.community_id) {
      const { data: member } = await auth.ctx.supabase
        .from("community_memberships")
        .select("id")
        .eq("community_id", data.community_id)
        .eq("user_id", auth.ctx.userId)
        .maybeSingle();
      if (!member) return fail("FORBIDDEN", "Community membership required", 403);
    }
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

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["agency"]);
  if (auth.error) return auth.error;
  const { supabase, userId } = auth.ctx;
  const { id } = await context.params;
  const { freelancerId } = await req.json();
  const { data } = await supabase
    .from("assessments")
    .select("invited_ids")
    .eq("created_by", userId)
    .eq("is_published", true)
    .eq("id", id)
    .single();
  if (!data) return fail("FORBIDDEN", "Published assessment required", 403);
  const { error } = await supabase
    .from("assessments")
    .update({ invited_ids: [...new Set([...data.invited_ids, freelancerId])] })
    .eq("id", id)
    .eq("created_by", userId)
    .select("id")
    .single();
  return error ? fail("BAD_REQUEST", "Could not invite freelancer", 400) : ok({ sent: true });
}
