import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

const addMemberSchema = z.object({
  userId: z.string().uuid().optional(),
  email: z.string().email().optional(),
  memberRole: z.enum(["member", "moderator"]).default("member"),
});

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

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: communityId } = await context.params;
    const body = await req.json();
    const parsed = addMemberSchema.parse(body);
    const { supabase } = auth.ctx;

    let targetUserId = parsed.userId;
    if (!targetUserId && parsed.email) {
      const { data: u } = await supabase
        .from("users")
        .select("id")
        .eq("email", parsed.email.trim().toLowerCase())
        .maybeSingle();
      targetUserId = u?.id;
    }

    if (!targetUserId) {
      return fail("NOT_FOUND", "No registered user found with that email or ID.", 404);
    }

    const { data, error } = await supabase
      .from("community_memberships")
      .insert({
        community_id: communityId,
        user_id: targetUserId,
        member_role: parsed.memberRole,
      })
      .select("id, community_id, user_id, member_role, joined_at, users!inner(id, full_name, email, role)")
      .single();

    if (error) {
      if (error.code === "23505") {
        return fail("CONFLICT", "User is already a member of this community.", 409);
      }
      return fail("BAD_REQUEST", error.message, 400);
    }

    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
