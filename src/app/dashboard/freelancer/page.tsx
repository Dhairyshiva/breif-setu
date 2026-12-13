import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { FreelancerDashboardClient } from "@/components/dashboard/FreelancerDashboardClient";

export default async function FreelancerDashboardPage() {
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

  if (profile.role !== "freelancer") {
    redirect("/dashboard/agency");
  }

  return (
    <FreelancerDashboardClient
      user={{
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
      }}
    />
  );
}
