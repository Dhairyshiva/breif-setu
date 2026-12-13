import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(req.url);
    const skill = searchParams.get("skill");
    const availability = searchParams.get("availability");

    let query = auth.ctx.supabase
      .from("freelancer_profiles")
      .select(
        "user_id, headline, bio, skills, hourly_rate, experience_years, portfolio_url, availability_status, verified_skills, updated_at, users!inner(id, full_name, avatar_url, email)"
      )
      .order("updated_at", { ascending: false })
      .limit(50);

    if (skill) {
      query = query.contains("skills", [skill]);
    }
    if (availability) {
      query = query.eq("availability_status", availability);
    }

    const { data, error } = await query;
    if (error) {
      return fail("BAD_REQUEST", error.message, 400);
    }

    return ok(data ?? []);
  } catch (error) {
    return handleApiError(error);
  }
}
