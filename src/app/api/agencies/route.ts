import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { data, error } = await auth.ctx.supabase
      .from("agency_profiles")
      .select("user_id, company_name, tagline, description, website_url, industry, team_size, location, users!inner(id, full_name, avatar_url)")
      .order("updated_at", { ascending: false })
      .limit(50);

    if (error) return fail("BAD_REQUEST", error.message, 400);
    return ok(data ?? []);
  } catch (error) {
    return handleApiError(error);
  }
}
