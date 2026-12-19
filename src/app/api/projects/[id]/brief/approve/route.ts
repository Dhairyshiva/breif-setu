import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data: participant } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!participant) return fail("FORBIDDEN", "Project unavailable", 403);
    const { data, error } = await auth.ctx.supabase
      .from("project_briefs")
      .update({ approved_by_agency: true })
      .eq("project_id", projectId)
      .select("*")
      .single();

    if (error || !data) {
      return fail("NOT_FOUND", error?.message ?? "Project brief not found.", 404);
    }

    if (auth.ctx.role === "freelancer" && !data?.approved_by_agency)
      return fail("FORBIDDEN", "Awaiting approval", 403);
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
