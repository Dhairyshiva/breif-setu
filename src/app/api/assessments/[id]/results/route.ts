import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: assessmentId } = await context.params;
    const { searchParams } = new URL(req.url);
    const freelancerId = searchParams.get("freelancerId");

    let query = auth.ctx.supabase
      .from("assessment_results")
      .select("*")
      .eq("assessment_id", assessmentId)
      .order("evaluated_at", { ascending: false });

    if (auth.ctx.role === "freelancer") {
      query = query.eq("freelancer_id", auth.ctx.userId);
    } else if (freelancerId) {
      query = query.eq("freelancer_id", freelancerId);
    }

    const { data, error } = await query;
    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok(data ?? []);
  } catch (error) {
    return handleApiError(error);
  }
}
