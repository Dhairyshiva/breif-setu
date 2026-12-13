import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AgencyDashboardClient } from "@/components/dashboard/AgencyDashboardClient";

export default async function AgencyDashboardPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  if (profile.role !== "agency") {
    redirect("/dashboard/freelancer");
  }

  return (
    <AgencyDashboardClient
      user={{
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
      }}
    />
  );
}
