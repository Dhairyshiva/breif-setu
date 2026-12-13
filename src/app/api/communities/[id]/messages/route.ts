import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { createMessageSchema } from "@/lib/validations/projects";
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
      .from("messages")
      .select("*, users!inner(id, full_name, avatar_url, role)")
      .eq("community_id", communityId)
      .order("created_at", { ascending: true })
      .limit(100);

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
    const parsed = createMessageSchema.parse(body);

    const { data, error } = await auth.ctx.supabase
      .from("messages")
      .insert({
        community_id: communityId,
        sender_id: auth.ctx.userId,
        content: parsed.content,
        attachments: parsed.attachments,
      })
      .select("*")
      .single();

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
