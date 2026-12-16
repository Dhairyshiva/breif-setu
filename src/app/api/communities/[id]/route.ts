import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

const updateCommunitySchema = z.object({
  name: z.string().min(3).max(120).optional(),
  description: z.string().max(2000).optional(),
  category: z.string().min(2).max(60).optional(),
  isPublic: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const { supabase, userId } = auth.ctx;

    const { data: community, error } = await supabase
      .from("communities")
      .select("*, users!communities_created_by_fkey(id, full_name, email)")
      .eq("id", id)
      .single();

    if (error || !community) {
      return fail("NOT_FOUND", "Community not found.", 404);
    }

    const { count } = await supabase
      .from("community_memberships")
      .select("id", { count: "exact", head: true })
      .eq("community_id", id);

    const { data: myMembership } = await supabase
      .from("community_memberships")
      .select("id, member_role")
      .eq("community_id", id)
      .eq("user_id", userId)
      .maybeSingle();

    return ok({
      ...community,
      memberCount: count ?? 0,
      isMember: Boolean(myMembership),
      myRole: myMembership?.member_role ?? null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateCommunitySchema.parse(body);

    const updatePayload: Record<string, unknown> = {};
    if (parsed.name !== undefined) updatePayload.name = parsed.name;
    if (parsed.description !== undefined) updatePayload.description = parsed.description;
    if (parsed.category !== undefined) updatePayload.category = parsed.category;
    if (parsed.isPublic !== undefined) updatePayload.is_public = parsed.isPublic;

    const { data, error } = await auth.ctx.supabase
      .from("communities")
      .update(updatePayload)
      .eq("id", id)
      .eq("created_by", auth.ctx.userId)
      .select("*")
      .single();

    if (error || !data) {
      return fail("FORBIDDEN", error?.message ?? "Only the community creator can edit this community.", 403);
    }

    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const { error } = await auth.ctx.supabase
      .from("communities")
      .delete()
      .eq("id", id)
      .eq("created_by", auth.ctx.userId);

    if (error) return fail("FORBIDDEN", error.message, 403);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
