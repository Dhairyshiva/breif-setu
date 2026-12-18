import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function AgencyGroupLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const demoRole = cookieStore.get("briefsetu_demo_role")?.value;

  if (demoRole === "freelancer") {
    redirect("/freelancer/dashboard");
  }
  if (demoRole === "agency") {
    return <>{children}</>;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "freelancer") {
      redirect("/freelancer/dashboard");
    }
  }

  return <>{children}</>;
}
