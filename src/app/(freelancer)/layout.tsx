import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WatsonxChatbot } from "@/components/shared/WatsonxChatbot";

export default async function FreelancerGroupLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const demoRole = cookieStore.get("briefsetu_demo_role")?.value;

  if (demoRole === "agency") {
    redirect("/agency/dashboard");
  }
  if (demoRole === "freelancer") {
    return (
      <>
        {children}
        <WatsonxChatbot />
      </>
    );
  }

  const supabase = await createServerSupabaseClient().catch(() => null);
  if (!supabase) redirect("/login?error=configuration&role=freelancer");
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?role=freelancer");
  if (user) {
    const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle();

    if (!profile) redirect("/login?error=profile");
    if (profile?.role === "agency") {
      redirect("/agency/dashboard");
    }
  }

  return (
    <>
      {children}
      <WatsonxChatbot />
    </>
  );
}
