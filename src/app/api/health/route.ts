import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ok, handleApiError } from "@/lib/api/response";

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("communities").select("id").limit(1);
    if (error) {
      throw error;
    }
    return ok({ status: "healthy", database: "connected", timestamp: new Date().toISOString() });
  } catch (error) {
    return handleApiError(error);
  }
}
