import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { parseTaskDescription, type PlatformNotification } from "@/lib/workflow/models";

export async function GET(req: Request) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { supabase, userId, role } = auth.ctx;

    const query = new URL(req.url).searchParams;
    if (query.has("events")) {
      let events = supabase
        .from("workspace_events")
        .select("id,label,href,seen,happened_at", { count: "exact" })
        .eq("recipient", userId);
      if (query.get("project")) events = events.eq("project_id", query.get("project"));
      if (query.has("unread")) events = events.eq("seen", false);
      const { data, error, count } = await events.order("happened_at", { ascending: false }).limit(60);
      if (error?.code === "PGRST205") {
        let projects = supabase
          .from("projects")
          .select("id,title,created_at,updated_at")
          .eq(role === "agency" ? "agency_id" : "freelancer_id", userId);
        if (query.get("project")) projects = projects.eq("id", query.get("project"));
        const { data: rows, error: loadError } = await projects.order("updated_at", { ascending: false });
        if (loadError) return fail("BAD_REQUEST", "Could not load activity", 400);
        const events = (rows ?? [])
          .flatMap((p) =>
            [
              ["Project created", p.created_at],
              ["Latest project update", p.updated_at],
            ]
              .filter(([, time], i) => time && (i === 0 || time !== p.created_at))
              .map(([label, time]) => ({
                id: p.id + time,
                label: label + " · " + p.title,
                href: "/" + role + "/projects/" + p.id,
                happened_at: time,
                seen: true,
              })),
          )
          .sort((a, b) => b.happened_at.localeCompare(a.happened_at));
        return ok({ events: query.has("unread") ? [] : events, unreadCount: 0, limited: true });
      }
      if (error) return fail("BAD_REQUEST", "Activity unavailable.", 400);

      if (role === "agency" && query.has("dashboard")) {
        const invites = await supabase
          .from("workspace_invites")
          .select("created_at,project_id,community_id,projects(title),communities(name)")
          .eq("sender", userId)
          .order("created_at", { ascending: false })
          .limit(20);
        const first = <T>(row: T | T[]) => (Array.isArray(row) ? row[0] : row);
        const outgoing = (invites.data ?? []).map((i) => ({
          label: "Freelancer invited · " + (i.project_id ? first(i.projects)?.title : first(i.communities)?.name),
          href: i.project_id ? "/agency/projects/" + i.project_id : "/agency/communities?id=" + i.community_id,
          happened_at: i.created_at,
        }));
        return ok({ events: [...(data ?? []), ...outgoing], unreadCount: count, partial: !!invites.error });
      }
      return ok({ events: data, unreadCount: count });
    }
    const { data: projects, error: pErr } = await supabase
      .from("projects")
      .select("id, title, agency_id, freelancer_id, status, updated_at, project_briefs(structured_data)")
      .or(`agency_id.eq.${userId},freelancer_id.eq.${userId}`)
      .order("updated_at", { ascending: false });

    if (pErr) return fail("BAD_REQUEST", pErr.message, 400);

    const notifications: PlatformNotification[] = [];
    if (role === "freelancer") {
      const { data } = await supabase
        .from("workspace_invites")
        .select("id,created_at,projects(title),communities(name)")
        .eq("recipient", userId);
      for (const row of (data ?? []) as any[])
        notifications.push({
          id: "workspace::" + row.id,
          type: "project_invite",
          title: row.projects ? "Project invitation" : "Community invitation",
          description: row.projects?.title ?? row.communities?.name,
          createdAt: new Date(row.created_at).toLocaleString(),
          requiresResponse: true,
          responseStatus: "pending_response",
          read: false,
        });
    }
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
        const isAssignedToMe =
          role === "freelancer" && (t.assignee_id === userId || proj?.freelancer_id === userId);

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
            createdAt: String(t.updated_at ?? t.created_at)
              .slice(0, 16)
              .replace("T", " "),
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
            createdAt: String(t.updated_at ?? t.created_at)
              .slice(0, 16)
              .replace("T", " "),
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
        if (att?.kind === "delivery") {
          notifications.push({
            id: "delivery::" + m.id,
            type: "review_submitted",
            title: "Deliverable submitted · " + proj?.title,
            description: att.name ?? "Project file",
            projectId: m.project_id,
            requiresResponse: false,
            responseStatus: "info",
            createdAt: m.created_at,
            read: m.sender_id === userId,
          });
        } else if (att?.type === "notification") {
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

export async function POST(req: Request) {
  const auth = await requireAuth(["agency"]);
  if (auth.error) return auth.error;
  const { type, target, recipient } = await req.json();
  if (!["community", "project"].includes(type)) return fail("BAD_REQUEST", "Select a destination", 400);
  const { supabase, userId } = auth.ctx;
  const { error } = await supabase
    .from("workspace_invites")
    .insert({ sender: userId, recipient, [type + "_id"]: target });
  if (error) return fail("BAD_REQUEST", "Invitation unavailable or already pending.", 400);
  return ok({ sent: true });
}
export async function PATCH(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  const { id, seen } = await req.json();
  if (typeof seen !== "boolean") return fail("BAD_REQUEST", "Expected a read state", 400);
  const { error } = await auth.ctx.supabase
    .from("workspace_events")
    .update({ seen })
    .eq("recipient", auth.ctx.userId)
    .eq("id", id)
    .select("id")
    .single();
  return error ? fail("BAD_REQUEST", "Could not update notification", 400) : ok({ seen });
}
