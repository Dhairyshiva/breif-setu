import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WatsonxChatbot } from "@/components/shared/WatsonxChatbot";

export default async function AgencyGroupLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const demoRole = cookieStore.get("briefsetu_demo_role")?.value;

  if (demoRole === "freelancer") {
    redirect("/freelancer/dashboard");
  }
  if (demoRole === "agency") {
    return (
      <>
        {children}
        <WatsonxChatbot />
      </>
    );
  }

  const supabase = await createServerSupabaseClient().catch(() => null);
  if (!supabase) redirect("/login?error=configuration&role=agency");
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?role=agency");
  if (user) {
    const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle();

    if (!profile) redirect("/login?error=profile");
    if (profile?.role === "freelancer") {
      redirect("/freelancer/dashboard");
    }
  }

  return (
    <>
      {children}
      <WatsonxChatbot />
    </>
  );
}
