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

    const { id: communityId } = await context.params;
    const { data, error } = await auth.ctx.supabase
      .from("community_memberships")
      .select("id, community_id, user_id, member_role, joined_at, users!inner(id, full_name, email, role)")
      .eq("community_id", communityId)
      .order("joined_at", { ascending: false });

    if (error) return fail("BAD_REQUEST", error.message, 400);
    return ok(data ?? []);
  } catch (error) {
    return handleApiError(error);
  }
}
