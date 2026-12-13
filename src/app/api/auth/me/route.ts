import { requireAuth } from "@/lib/auth/guards";
import { ok, handleApiError } from "@/lib/api/response";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { ctx } = auth;
    const profileTable =
      ctx.role === "agency" ? "agency_profiles" : "freelancer_profiles";

    const { data: roleProfile } = await ctx.supabase
      .from(profileTable)
      .select("*")
      .eq("user_id", ctx.userId)
      .single();

    return ok({
      id: ctx.userId,
      email: ctx.email,
      fullName: ctx.fullName,
      role: ctx.role,
      profile: roleProfile ?? null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
