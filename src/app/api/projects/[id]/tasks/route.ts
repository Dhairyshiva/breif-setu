import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { createTaskSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data, error } = await auth.ctx.supabase
      .from("tasks")
      .select("*")
      .eq("project_id", projectId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok(data ?? []);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const body = await req.json();
    const parsed = createTaskSchema.parse(body);

    const { data, error } = await auth.ctx.supabase
      .from("tasks")
      .insert({
        project_id: projectId,
        title: parsed.title,
        description: parsed.description,
        status: parsed.status,
        priority: parsed.priority,
        assignee_id: parsed.assigneeId ?? null,
        due_date: parsed.dueDate ?? null,
        position: parsed.position,
        created_by: auth.ctx.userId,
      })
      .select("*")
      .single();

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
