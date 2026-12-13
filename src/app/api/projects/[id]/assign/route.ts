import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { assignProjectSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await req.json();
    const parsed = assignProjectSchema.parse(body);

    const { data: freelancer } = await auth.ctx.supabase
      .from("users")
      .select("id, role")
      .eq("id", parsed.freelancerId)
      .eq("role", "freelancer")
      .single();

    if (!freelancer) {
      return fail("BAD_REQUEST", "Target user must be a registered freelancer.", 400);
    }

    const { data, error } = await auth.ctx.supabase
      .from("projects")
      .update({
        freelancer_id: parsed.freelancerId,
        status: "in_progress",
      })
      .eq("id", id)
      .eq("agency_id", auth.ctx.userId)
      .select("*")
      .single();

    if (error || !data) {
      return fail("NOT_FOUND", error?.message ?? "Project not found.", 404);
    }

    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
