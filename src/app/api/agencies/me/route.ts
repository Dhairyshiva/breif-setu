import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { updateAgencyProfileSchema } from "@/lib/validations/profiles";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = updateAgencyProfileSchema.parse(body);
    const { supabase, userId } = auth.ctx;

    if (parsed.fullName !== undefined) {
      const { error: userError } = await supabase
        .from("users")
        .update({ full_name: parsed.fullName })
        .eq("id", userId);
      if (userError) return fail("BAD_REQUEST", userError.message, 400);
    }

    const profileUpdate: Record<string, unknown> = {};
    if (parsed.companyName !== undefined) profileUpdate.company_name = parsed.companyName;
    if (parsed.tagline !== undefined) profileUpdate.tagline = parsed.tagline;
    if (parsed.description !== undefined) profileUpdate.description = parsed.description;
    if (parsed.websiteUrl !== undefined)
      profileUpdate.website_url = parsed.websiteUrl || null;
    if (parsed.industry !== undefined) profileUpdate.industry = parsed.industry;
    if (parsed.teamSize !== undefined) profileUpdate.team_size = parsed.teamSize;
    if (parsed.location !== undefined) profileUpdate.location = parsed.location;

    if (Object.keys(profileUpdate).length > 0) {
      const { error: profError } = await supabase
        .from("agency_profiles")
        .update(profileUpdate)
        .eq("user_id", userId);
      if (profError) return fail("BAD_REQUEST", profError.message, 400);
    }

    const { data, error } = await supabase
      .from("agency_profiles")
      .select("*, users!inner(id, full_name, email, avatar_url, role)")
      .eq("user_id", userId)
      .single();

    if (error) return fail("NOT_FOUND", error.message, 404);
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
