import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { updateProjectSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const { data, error } = await auth.ctx.supabase
      .from("projects")
      .select("*, project_briefs(*)")
      .eq("id", id)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .single();

    if (error || !data) {
      return fail("NOT_FOUND", "Project not found.", 404);
    }

    if (auth.ctx.role === "freelancer" && !data.project_briefs?.approved_by_agency) data.project_briefs = null;
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateProjectSchema.parse(body);

    const updateData: Record<string, unknown> = {};
    if (parsed.title !== undefined) updateData.title = parsed.title;
    if (parsed.status !== undefined) updateData.status = parsed.status;
    if (parsed.budgetMin !== undefined) updateData.budget_min = parsed.budgetMin;
    if (parsed.budgetMax !== undefined) updateData.budget_max = parsed.budgetMax;
    if (parsed.currency !== undefined) updateData.currency = parsed.currency;
    if (parsed.deadline !== undefined) updateData.deadline = parsed.deadline;

    const { data, error } = await auth.ctx.supabase
      .from("projects")
      .update(updateData)
      .eq("id", id)
      .eq("agency_id", auth.ctx.userId)
      .select("*")
      .single();

    if (error || !data) {
      return fail("NOT_FOUND", error?.message ?? "Project not found or not owned by agency.", 404);
    }

    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const { error } = await auth.ctx.supabase
      .from("projects")
      .delete()
      .eq("id", id)
      .eq("agency_id", auth.ctx.userId);

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
