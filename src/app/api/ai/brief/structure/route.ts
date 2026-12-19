import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { structureBriefRequestSchema } from "@/lib/agents/project-structuring/schema";
import { structureProjectBrief } from "@/lib/agents/project-structuring";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = structureBriefRequestSchema.parse(body);

    if (parsed.projectId) {
      const { data } = await auth.ctx.supabase
        .from("projects")
        .select("id")
        .eq("id", parsed.projectId)
        .eq("agency_id", auth.ctx.userId)
        .maybeSingle();
      if (!data) return fail("FORBIDDEN", "Project unavailable", 403);
    }
    const result = await structureProjectBrief(parsed.rawInstructions, parsed.categoryHint);

    if (parsed.projectId) {
      const { data: existing } = await auth.ctx.supabase
        .from("project_briefs")
        .select("id, version, structured_data")
        .eq("project_id", parsed.projectId)
        .single();

      if (existing) {
        const { data: updated, error } = await auth.ctx.supabase
          .from("project_briefs")
          .update({
            version: existing.version + 1,
            raw_prompt: parsed.rawInstructions,
            structured_data: {
              ...result.brief,
              attachments: existing.structured_data?.attachments ?? [],
              reviews: existing.structured_data?.reviews ?? {},
            },
            ai_model: result.aiMode === "llm" ? result.model : "deterministic-v2",
            approved_by_agency: false,
          })
          .eq("project_id", parsed.projectId)
          .select("*")
          .single();

        if (error) return fail("BAD_REQUEST", error.message, 400);
        return ok({ ...result, savedBrief: updated });
      }

      const { data: created, error } = await auth.ctx.supabase
        .from("project_briefs")
        .insert({
          project_id: parsed.projectId,
          version: 1,
          raw_prompt: parsed.rawInstructions,
          structured_data: result.brief,
          ai_model: result.aiMode === "llm" ? result.model : "deterministic-v2",
          approved_by_agency: false,
        })
        .select("*")
        .single();

      if (error) return fail("BAD_REQUEST", error.message, 400);
      return ok({ ...result, savedBrief: created }, 201);
    }

    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
