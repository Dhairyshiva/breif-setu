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
    const { supabase } = auth.ctx;

    const { data: community, error } = await supabase
      .from("communities")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !community) {
      return fail("NOT_FOUND", "Community not found.", 404);
    }

    const { count } = await supabase
      .from("community_memberships")
      .select("id", { count: "exact", head: true })
      .eq("community_id", id);

    return ok({ ...community, memberCount: count ?? 0 });
  } catch (error) {
    return handleApiError(error);
  }
}
