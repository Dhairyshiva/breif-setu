import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { parseTaskDescription, type PlatformNotification } from "@/lib/workflow/models";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { supabase, userId, role } = auth.ctx;

    const { data: projects, error: pErr } = await supabase
      .from("projects")
      .select("id, title, agency_id, freelancer_id, status, updated_at, project_briefs(structured_data)")
      .or(`agency_id.eq.${userId},freelancer_id.eq.${userId}`)
      .order("updated_at", { ascending: false });

    if (pErr) return fail("BAD_REQUEST", pErr.message, 400);

    const notifications: PlatformNotification[] = [];
    const projIds = (projects ?? []).map((p) => p.id);
    const projMap = new Map((projects ?? []).map((p) => [p.id, p]));

    // 1. Project & assignment invitations requiring Accept / Reject
    if (projIds.length > 0) {
      const { data: tasks } = await supabase
        .from("tasks")
        .select("*")
        .in("project_id", projIds)
        .order("updated_at", { ascending: false });

      for (const t of tasks ?? []) {
        const proj = projMap.get(t.project_id);
        const { meta } = parseTaskDescription(t.description);
        const isAssignedToMe = role === "freelancer" && (t.assignee_id === userId || proj?.freelancer_id === userId);

        if (isAssignedToMe && meta.lifecycleStatus === "pending_acceptance") {
          notifications.push({
            id: `task-invite::${t.id}`,
            type: "assignment_invite",
            title: `New Assignment: ${t.title}`,
            description: `Project "${proj?.title}" requires your acceptance${t.due_date ? ` (Due ${String(t.due_date).slice(0, 10)})` : ""}.`,
            projectId: t.project_id,
            assignmentId: t.id,
            requiresResponse: true,
            responseStatus: "pending_response",
            createdAt: String(t.updated_at ?? t.created_at).slice(0, 16).replace("T", " "),
            read: false,
          });
        } else if (meta.lifecycleStatus === "revision_required") {
          notifications.push({
            id: `task-rev::${t.id}`,
            type: "changes_requested",
            title: `Changes Requested: ${t.title}`,
            description: meta.reviewComments || "The agency requested updates during review.",
            projectId: t.project_id,
            assignmentId: t.id,
            requiresResponse: false,
            responseStatus: "info",
            createdAt: String(t.updated_at ?? t.created_at).slice(0, 16).replace("T", " "),
            read: false,
          });
        }
      }

      // 2. Notification events from messages table
      const { data: msgs } = await supabase
        .from("messages")
        .select("id, project_id, sender_id, content, attachments, created_at, users!inner(full_name)")
        .in("project_id", projIds)
        .order("created_at", { ascending: false })
        .limit(30);

      for (const m of msgs ?? []) {
        const proj = projMap.get(m.project_id);
        const att = Array.isArray(m.attachments) ? (m.attachments[0] as any) : null;
        if (att?.type === "notification") {
          notifications.push({
            id: `msg-notif::${m.id}`,
            type: att.notificationType ?? "assignment_updated",
            title: `${proj?.title ?? "Project"} Update`,
            description: m.content,
            projectId: m.project_id,
            assignmentId: att.taskId,
            requiresResponse: false,
            responseStatus: att.responseStatus ?? "info",
            rejectionReason: att.rejectionReason,
            createdAt: String(m.created_at).slice(0, 16).replace("T", " "),
            read: m.sender_id === userId,
          });
        } else if (m.sender_id !== userId) {
          notifications.push({
            id: `msg::${m.id}`,
            type: "message_received",
            title: `New Message from ${(m as any).users?.full_name || "Collaborator"}`,
            description: m.content,
            projectId: m.project_id,
            requiresResponse: false,
            responseStatus: "info",
            createdAt: String(m.created_at).slice(0, 16).replace("T", " "),
            read: false,
          });
        }
      }
    }

    return ok({
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
