import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { upsertBriefSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data, error } = await auth.ctx.supabase
      .from("project_briefs")
      .select("*")
      .eq("project_id", projectId)
      .single();

    if (error || !data) {
      return fail("NOT_FOUND", "Project brief not found.", 404);
    }

    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const body = await req.json();
    const parsed = upsertBriefSchema.parse(body);

    const { supabase } = auth.ctx;

    const { data: existing } = await supabase
      .from("project_briefs")
      .select("id, version")
      .eq("project_id", projectId)
      .single();

    if (existing) {
      const { data, error } = await supabase
        .from("project_briefs")
        .update({
          version: existing.version + 1,
          raw_prompt: parsed.rawPrompt,
          structured_data: parsed.structuredData,
          ai_model: parsed.aiModel ?? null,
          approved_by_agency: false,
        })
        .eq("project_id", projectId)
        .select("*")
        .single();

      if (error) return fail("BAD_REQUEST", error.message, 400);
      return ok(data);
    }

    const { data, error } = await supabase
      .from("project_briefs")
      .insert({
        project_id: projectId,
        version: 1,
        raw_prompt: parsed.rawPrompt,
        structured_data: parsed.structuredData,
        ai_model: parsed.aiModel ?? null,
        approved_by_agency: false,
      })
      .select("*")
      .single();

    if (error) return fail("BAD_REQUEST", error.message, 400);
    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
