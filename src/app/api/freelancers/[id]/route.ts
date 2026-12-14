import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const { data, error } = await auth.ctx.supabase
      .from("freelancer_profiles")
      .select("*, users!inner(id, full_name, email, avatar_url, role)")
      .eq("user_id", id)
      .single();

    if (error || !data) {
      return fail("NOT_FOUND", "Freelancer profile not found.", 404);
    }

    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
