import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

const addMemberSchema = z.object({
  userId: z.string().uuid().optional(),
  email: z.string().email().optional(),
  memberRole: z.enum(["member", "moderator"]).default("member"),
});

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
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

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: communityId } = await context.params;
    const body = await req.json();
    const parsed = addMemberSchema.parse(body);
    const { supabase } = auth.ctx;
    const { data: owned } = await supabase
      .from("communities")
      .select("id")
      .eq("id", communityId)
      .eq("created_by", auth.ctx.userId)
      .maybeSingle();
    if (!owned) return fail("FORBIDDEN", "Community owner required", 403);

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

    const { error } = await supabase
      .from("workspace_invites")
      .insert({ sender: auth.ctx.userId, recipient: targetUserId, community_id: communityId });
    if (error)
      return fail(
        "BAD_REQUEST",
        error.code === "PGRST205"
          ? "Apply the workspace events migration to enable invitations."
          : "Cannot invite this member. Check for a pending invitation.",
        400,
      );
    return ok({ sent: true }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["agency"]);
  if (auth.error) return auth.error;
  const { supabase, userId } = auth.ctx;
  const { id } = await context.params;
  const target = new URL(req.url).searchParams.get("userId");
  const { data } = await supabase
    .from("communities")
    .select("id")
    .eq("id", id)
    .eq("created_by", userId)
    .maybeSingle();
  if (!data || !target || target === userId) return fail("FORBIDDEN", "Cannot remove member", 403);
  const { error } = await supabase
    .from("community_memberships")
    .delete()
    .eq("community_id", id)
    .eq("user_id", target)
    .neq("member_role", "owner")
    .select("id")
    .single();
  return error ? fail("BAD_REQUEST", "Member not removed", 400) : ok({ removed: true });
}
