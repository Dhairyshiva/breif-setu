import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { updateFreelancerProfileSchema } from "@/lib/validations/profiles";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAuth(["freelancer"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = updateFreelancerProfileSchema.parse(body);
    const { supabase, userId } = auth.ctx;

    if (parsed.fullName !== undefined) {
      const { error: userError } = await supabase
        .from("users")
        .update({ full_name: parsed.fullName })
        .eq("id", userId);
      if (userError) return fail("BAD_REQUEST", userError.message, 400);
    }

    const profileUpdate: Record<string, unknown> = {};
    if (parsed.headline !== undefined) profileUpdate.headline = parsed.headline;
    if (parsed.bio !== undefined) profileUpdate.bio = parsed.bio;
    if (parsed.skills !== undefined) profileUpdate.skills = parsed.skills;
    if (parsed.hourlyRate !== undefined) profileUpdate.hourly_rate = parsed.hourlyRate;
    if (parsed.experienceYears !== undefined)
      profileUpdate.experience_years = parsed.experienceYears;
    if (parsed.portfolioUrl !== undefined)
      profileUpdate.portfolio_url = parsed.portfolioUrl || null;
    if (parsed.availabilityStatus !== undefined)
      profileUpdate.availability_status = parsed.availabilityStatus;

    if (Object.keys(profileUpdate).length > 0) {
      const { error: profError } = await supabase
        .from("freelancer_profiles")
        .update(profileUpdate)
        .eq("user_id", userId);
      if (profError) return fail("BAD_REQUEST", profError.message, 400);
    }

    const { data, error } = await supabase
      .from("freelancer_profiles")
      .select("*, users!inner(id, full_name, email, avatar_url, role)")
      .eq("user_id", userId)
      .single();

    if (error) return fail("NOT_FOUND", error.message, 404);
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
