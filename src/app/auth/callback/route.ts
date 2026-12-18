import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const requestedRole = searchParams.get("role") === "agency" ? "agency" : "freelancer";

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_oauth_code`);
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.user) {
      return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
    }

    const user = data.user;
    const { data: existingUser } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    const finalRole: "agency" | "freelancer" =
      existingUser?.role === "agency" || existingUser?.role === "freelancer"
        ? existingUser.role
        : requestedRole;

    if (!existingUser) {
      const fullName =
        (user.user_metadata?.full_name as string | undefined) ||
        (user.user_metadata?.name as string | undefined) ||
        user.email?.split("@")[0] ||
        "BriefSetu User";
      const avatarUrl = (user.user_metadata?.avatar_url as string | undefined) || null;

      await supabase.from("users").upsert(
        {
          id: user.id,
          email: user.email ?? "",
          full_name: fullName,
          role: finalRole,
          avatar_url: avatarUrl,
        },
        { onConflict: "id" },
      );

      if (finalRole === "agency") {
        await supabase.from("agency_profiles").upsert(
          {
            user_id: user.id,
            company_name: fullName,
          },
          { onConflict: "user_id" },
        );
      } else {
        await supabase.from("freelancer_profiles").upsert(
          {
            user_id: user.id,
            headline: "BriefSetu Collaborator",
          },
          { onConflict: "user_id" },
        );
      }
    }

    const target = finalRole === "agency" ? "/agency/dashboard" : "/freelancer/dashboard";
    const response = NextResponse.redirect(`${origin}${target}`);
    response.cookies.delete("briefsetu_demo_role");
    return response;
  } catch {
    return NextResponse.redirect(`${origin}/login?error=oauth_exception`);
  }
}
