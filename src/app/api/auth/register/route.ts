import { NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validations/auth";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.parse(body);

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.email,
      password: parsed.password,
      options: {
        data: {
          full_name: parsed.fullName,
          role: parsed.role,
          company_name: parsed.companyName ?? parsed.fullName,
          headline: parsed.headline ?? "",
        },
      },
    });

    if (error) {
      const status = error.message.toLowerCase().includes("already") ? 409 : 400;
      return fail(status === 409 ? "CONFLICT" : "BAD_REQUEST", error.message, status);
    }

    return ok(
      {
        user: {
          id: data.user?.id,
          email: data.user?.email,
          fullName: parsed.fullName,
          role: parsed.role,
        },
        session: data.session
          ? {
              accessToken: data.session.access_token,
              expiresAt: data.session.expires_at,
            }
          : null,
        emailConfirmationRequired: !data.session,
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
