import type { User } from "@supabase/supabase-js";
import type { createServerSupabaseClient } from "@/lib/supabase/server";

export async function ensureProfile(
  db: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  user: User,
  requested?: string,
) {
  const meta = user.user_metadata;
  const name = meta.full_name || meta.name || user.email?.split("@")[0] || "BriefSetu member";
  const { data: existing, error } = await db
    .from("users")
    .select("id,email,full_name,avatar_url,role")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw Error("Cannot read account profile. Check Supabase access policies.");
  const role = existing?.role ?? ((requested ?? meta.role) === "agency" ? "agency" : "freelancer");
  const profile = existing ?? {
    id: user.id,
    email: user.email,
    full_name: name,
    avatar_url: meta.avatar_url ?? null,
    role,
  };
  if (!existing) {
    const { error } = await db.from("users").insert(profile);
    if (error) throw Error("Could not create account profile. Check Supabase access policies.");
  }
  const table = role === "agency" ? "agency_profiles" : "freelancer_profiles";
  const { data: details, error: lookup } = await db
    .from(table)
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (lookup) throw Error("Unable to load workspace profile.");
  if (!details) {
    const { error } = await db
      .from(table)
      .insert({
        user_id: user.id,
        ...(role === "agency" ? { company_name: meta.company_name || name } : { headline: meta.headline || "" }),
      });
    if (error) throw Error("Could not initialize workspace profile.");
  }
  return profile;
}
