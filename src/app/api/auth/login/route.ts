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

    const { data: profile } = await supabase
      .from("users")
      .select("id, email, full_name, avatar_url, role")
      .eq("id", data.user.id)
      .single();

    return ok({
      user: profile ?? {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.user_metadata?.full_name ?? "",
        role: data.user.user_metadata?.role ?? "freelancer",
      },
      session: {
        accessToken: data.session.access_token,
        expiresAt: data.session.expires_at,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
