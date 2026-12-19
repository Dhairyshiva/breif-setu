import { ensureProfile } from "@/lib/auth/profile";
import { NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validations/auth";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.parse(body);

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.email,
      password: parsed.password,
    });

    if (error || !data.user || !data.session) {
      return fail("UNAUTHORIZED", error?.message ?? "Invalid credentials.", 401);
    }

    const profile = await ensureProfile(supabase, data.user);
    const response = ok({
      user: profile,
      session: {
        accessToken: data.session.access_token,
        expiresAt: data.session.expires_at,
      },
    });
    if (data.session) response.cookies.delete("briefsetu_demo_role");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
