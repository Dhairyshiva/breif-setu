import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { refineBriefRequestSchema } from "@/lib/agents/project-structuring/schema";
import { refineProjectBrief } from "@/lib/agents/project-structuring";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = refineBriefRequestSchema.parse(body);

    const refined = refineProjectBrief(parsed.currentBrief, parsed.clarificationAnswers);

    if (parsed.projectId) {
      const { data: owner } = await auth.ctx.supabase
        .from("projects")
        .select("id")
        .eq("id", parsed.projectId)
        .eq("agency_id", auth.ctx.userId)
        .maybeSingle();
      if (!owner) return fail("FORBIDDEN", "Project unavailable", 403);
      const { data: existing } = await auth.ctx.supabase
        .from("project_briefs")
        .select("id, version")
        .eq("project_id", parsed.projectId)
        .single();

      if (existing) {
        const { data: updated, error } = await auth.ctx.supabase
          .from("project_briefs")
          .update({
            version: existing.version + 1,
            structured_data: refined,
            approved_by_agency: false,
          })
          .eq("project_id", parsed.projectId)
          .select("*")
          .single();

        if (error) return fail("BAD_REQUEST", error.message, 400);
        return ok({ brief: refined, savedBrief: updated });
      }
    }

    return ok({ brief: refined, savedBrief: null });
  } catch (error) {
    return handleApiError(error);
  }
}
