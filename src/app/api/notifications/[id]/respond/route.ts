import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { LIFECYCLE_STATUS_META, parseTaskDescription, serializeTaskDescription } from "@/lib/workflow/models";

const respondSchema = z.object({
  decision: z.enum(["accept", "reject"]),
  rejectionReason: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await req.json();
    const parsed = respondSchema.parse(body);
    const { supabase, userId, fullName } = auth.ctx;

    const decodedId = decodeURIComponent(id);
    const [, targetId] = decodedId.includes("::") ? decodedId.split("::") : ["task-invite", decodedId];

    if (decodedId.startsWith("workspace::")) {
      const { error } = await supabase.rpc("respond_workspace_invite", {
        invite: targetId,
        accept_invite: parsed.decision === "accept",
      });
      if (error) return fail("BAD_REQUEST", "Invitation is no longer available.", 400);
      return ok({ decision: parsed.decision });
    }
    const { data: task, error: tErr } = await supabase
      .from("tasks")
      .select("*, projects!inner(id, title, agency_id, freelancer_id)")
      .eq("id", targetId)
      .single();

    if (tErr || !task) {
      return fail("NOT_FOUND", "Invitation or assignment not found.", 404);
    }

    const project = (task as any).projects;
    if (task.assignee_id !== userId && project?.freelancer_id !== userId) {
      return fail("FORBIDDEN", "Only the assigned freelancer can accept or reject this assignment.", 403);
    }

    const { text, meta } = parseTaskDescription(task.description);
    if (meta.lifecycleStatus !== "pending_acceptance") {
      return fail("CONFLICT", `This assignment has already been ${meta.lifecycleStatus.replace("_", " ")}.`, 409);
    }

    const nextStatus = parsed.decision === "accept" ? "accepted" : "draft";
    const nextMeta = {
      ...meta,
      lifecycleStatus: nextStatus as typeof meta.lifecycleStatus,
      ...(parsed.decision === "reject" && parsed.rejectionReason
        ? { reviewComments: `Rejected by freelancer: ${parsed.rejectionReason}` }
        : {}),
    };

    const { data: updatedTask, error: updErr } = await supabase
      .from("tasks")
      .update({
        status: LIFECYCLE_STATUS_META[nextStatus].dbStatus,
        description: serializeTaskDescription(text, nextMeta),
        ...(parsed.decision === "reject" ? { assignee_id: null } : {}),
      })
      .eq("id", task.id)
      .select("*")
      .single();

    if (updErr || !updatedTask) {
      return fail("BAD_REQUEST", updErr?.message ?? "Failed to update assignment response.", 400);
    }

    const actor = fullName || auth.ctx.email;
    const summaryText =
      parsed.decision === "accept"
        ? `${actor} accepted assignment "${task.title}".`
        : `${actor} rejected assignment "${task.title}"${parsed.rejectionReason ? `: ${parsed.rejectionReason}` : "."}`;

    await supabase.from("messages").insert({
      project_id: task.project_id,
      sender_id: userId,
      content: summaryText,
      attachments: [
        {
          type: "notification",
          notificationType: "assignment_updated",
          taskId: task.id,
          responseStatus: parsed.decision === "accept" ? "accepted" : "rejected",
          ...(parsed.rejectionReason ? { rejectionReason: parsed.rejectionReason } : {}),
        },
      ],
    });

    return ok({
      assignment: updatedTask,
      responseStatus: parsed.decision === "accept" ? "accepted" : "rejected",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
