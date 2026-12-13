import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { updateTaskSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ taskId: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { taskId } = await context.params;
    const body = await req.json();
    const parsed = updateTaskSchema.parse(body);

    const updateData: Record<string, unknown> = {};
    if (parsed.title !== undefined) updateData.title = parsed.title;
    if (parsed.description !== undefined) updateData.description = parsed.description;
    if (parsed.status !== undefined) updateData.status = parsed.status;
    if (parsed.priority !== undefined) updateData.priority = parsed.priority;
    if (parsed.assigneeId !== undefined) updateData.assignee_id = parsed.assigneeId;
    if (parsed.dueDate !== undefined) updateData.due_date = parsed.dueDate;
    if (parsed.position !== undefined) updateData.position = parsed.position;

    const { data, error } = await auth.ctx.supabase
      .from("tasks")
      .update(updateData)
      .eq("id", taskId)
      .select("*")
      .single();

    if (error || !data) {
      return fail("NOT_FOUND", error?.message ?? "Task not found or access denied.", 404);
    }

    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ taskId: string }> }
) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { taskId } = await context.params;
    const { error } = await auth.ctx.supabase.from("tasks").delete().eq("id", taskId);

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
