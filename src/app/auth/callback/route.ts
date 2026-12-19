import { ensureProfile } from "@/lib/auth/profile";
import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const requestedRole = searchParams.get("role") === "agency" ? "agency" : "freelancer";

  if (searchParams.has("error")) return NextResponse.redirect(origin + "/login?error=oauth_failed");
  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_oauth_code`);
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.user) {
      return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
    }

    const { role: finalRole } = await ensureProfile(supabase, data.user, requestedRole);
    const target = finalRole === "agency" ? "/agency/dashboard" : "/freelancer/dashboard";
    const response = NextResponse.redirect(`${origin}${target}`);
    response.cookies.delete("briefsetu_demo_role");
    return response;
  } catch {
    return NextResponse.redirect(`${origin}/login?error=oauth_exception`);
  }
}
