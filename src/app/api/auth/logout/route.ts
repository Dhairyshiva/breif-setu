import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { getBearerToken } from "@/lib/auth/guards";

export async function POST() {
  try {
    const token = await getBearerToken();
    const supabase = await createServerSupabaseClient(token);
    const { error } = await supabase.auth.signOut();

    if (error) {
      return fail("BAD_REQUEST", error.message, 400);
    }

    return ok({ loggedOut: true });
  } catch (error) {
    return handleApiError(error);
  }
}
