import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: communityId } = await context.params;
    const { supabase, userId } = auth.ctx;

    const { data: group } = await supabase
      .from("communities")
      .select("is_public")
      .eq("id", communityId)
      .maybeSingle();
    if (!group?.is_public) return fail("FORBIDDEN", "Private group. Ask the owner for an invitation.", 403);
    const { data, error } = await supabase
      .from("community_memberships")
      .insert({
        community_id: communityId,
        user_id: userId,
        member_role: "member",
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return fail("CONFLICT", "Already a member of this community.", 409);
      }
      return fail("BAD_REQUEST", error.message, 400);
    }

    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: communityId } = await context.params;
    const { supabase, userId } = auth.ctx;

    const { error } = await supabase
      .from("community_memberships")
      .delete()
      .eq("community_id", communityId)
      .eq("user_id", userId);

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok({ left: true });
  } catch (error) {
    return handleApiError(error);
  }
}
