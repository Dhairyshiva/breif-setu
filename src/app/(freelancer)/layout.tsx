import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function FreelancerGroupLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const demoRole = cookieStore.get("briefsetu_demo_role")?.value;

  if (demoRole === "agency") {
    redirect("/agency/dashboard");
  }
  if (demoRole === "freelancer") {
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

    if (profile?.role === "agency") {
      redirect("/agency/dashboard");
    }
  }

  return <>{children}</>;
}
