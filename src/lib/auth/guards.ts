import { headers } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fail } from "@/lib/api/response";

export type UserRole = "freelancer" | "agency";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>;
}

export async function getBearerToken(): Promise<string | undefined> {
  const headerList = await headers();
  const auth = headerList.get("authorization");
  if (!auth) return undefined;
  const [scheme, token] = auth.split(" ");
  if (scheme?.toLowerCase() === "bearer" && token) {
    return token;
  }
  return undefined;
}

export async function requireAuth(
  allowedRoles?: UserRole[]
): Promise<{ ctx: AuthenticatedContext; error?: never } | { ctx?: never; error: ReturnType<typeof fail> }> {
  const token = await getBearerToken();
  const supabase = await createServerSupabaseClient(token);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return { error: fail("UNAUTHORIZED", "Authentication required.", 401) };
  }

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return { error: fail("FORBIDDEN", "User profile not initialized.", 403) };
  }

  const role = profile.role as UserRole;
  if (allowedRoles && !allowedRoles.includes(role)) {
    return {
      error: fail(
        "FORBIDDEN",
        `This action requires role: ${allowedRoles.join(" or ")}.`,
        403
      ),
    };
  }

  return {
    ctx: {
      userId: profile.id,
      email: profile.email,
      role,
      fullName: profile.full_name,
      supabase,
    },
  };
}
