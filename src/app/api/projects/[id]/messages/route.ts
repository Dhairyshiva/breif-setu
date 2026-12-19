import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { createMessageSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data: authorized } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!authorized) return fail("FORBIDDEN", "Project unavailable", 403);
    const { data, error } = await auth.ctx.supabase
      .from("messages")
      .select("*, users!inner(id, full_name, avatar_url, role)")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true })
      .limit(100);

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

    const { id: projectId } = await context.params;
    const { data: authorized } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!authorized) return fail("FORBIDDEN", "Project unavailable", 403);
    const body = await req.json();
    const parsed = createMessageSchema.parse(body);

    const { data, error } = await auth.ctx.supabase
      .from("messages")
      .insert({
        project_id: projectId,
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
