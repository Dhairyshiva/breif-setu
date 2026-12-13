import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { createProjectSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    let query = auth.ctx.supabase
      .from("projects")
      .select("*, project_briefs(id, version, approved_by_agency, structured_data)")
      .order("created_at", { ascending: false })
      .limit(50);

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok(data ?? []);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = createProjectSchema.parse(body);

    const { data, error } = await auth.ctx.supabase
      .from("projects")
      .insert({
        agency_id: auth.ctx.userId,
        title: parsed.title,
        status: parsed.status,
        budget_min: parsed.budgetMin ?? null,
        budget_max: parsed.budgetMax ?? null,
        currency: parsed.currency,
        deadline: parsed.deadline ?? null,
      })
      .select("*")
      .single();

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
