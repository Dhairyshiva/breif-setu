import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { parseTaskDescription } from "@/lib/workflow/models";

export interface CollaboratorChecklistItem {
  id: string;
  projectId: string;
  projectTitle: string;
  assignmentId: string;
  assignmentTitle: string;
  requirement: string;
  completed: boolean;
  status: string;
  dueDate: string | null;
}

export interface CollaboratorProgressSummary {
  collaboratorId: string;
  collaboratorName: string;
  collaboratorEmail: string;
  headline: string;
  totalAssigned: number;
  completedCount: number;
  pendingCount: number;
  completionPercentage: number;
  progressStatus: "On Track" | "In Progress" | "Needs Attention" | "Completed";
  checklist: CollaboratorChecklistItem[];
  missingItems: Array<{
    id: string;
    projectId: string;
    projectTitle: string;
    assignmentTitle: string;
    field: string;
    reason: string;
  }>;
}

export async function GET() {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { supabase, userId } = auth.ctx;

    const { data: projects, error: pErr } = await supabase
      .from("projects")
      .select("id, title, freelancer_id")
      .eq("agency_id", userId);

    if (pErr) return fail("BAD_REQUEST", pErr.message, 400);
    if (!projects || projects.length === 0) return ok([]);

    const projIds = projects.map((p) => p.id);
    const projMap = new Map(projects.map((p) => [p.id, p]));

    const { data: tasks, error: tErr } = await supabase
      .from("tasks")
      .select("*")
      .in("project_id", projIds)
      .order("created_at", { ascending: false });

    if (tErr) return fail("BAD_REQUEST", tErr.message, 400);

    const { data: freelancers } = await supabase
      .from("freelancer_profiles")
      .select("user_id, headline, users!inner(id, full_name, email)");

    const flMap = new Map(
      (freelancers ?? []).map((f: any) => [
        f.user_id,
        {
          name: f.users?.full_name || f.users?.email || "Collaborator",
          email: f.users?.email || "",
          headline: f.headline || "Collaborator",
        },
      ])
    );

    const grouped = new Map<string, CollaboratorProgressSummary>();

    for (const t of tasks ?? []) {
      const proj = projMap.get(t.project_id);
      const collabId = t.assignee_id || proj?.freelancer_id || "unassigned";
      const info =
        collabId === "unassigned"
          ? { name: "Unassigned Tasks", email: "Assign a collaborator", headline: "Pending Assignment" }
          : flMap.get(collabId) ?? { name: "Assigned Collaborator", email: "", headline: "Freelancer" };

      if (!grouped.has(collabId)) {
        grouped.set(collabId, {
          collaboratorId: collabId,
          collaboratorName: info.name,
          collaboratorEmail: info.email,
          headline: info.headline,
          totalAssigned: 0,
          completedCount: 0,
          pendingCount: 0,
          completionPercentage: 0,
          progressStatus: "In Progress",
          checklist: [],
          missingItems: [],
        });
      }

      const entry = grouped.get(collabId)!;
      const { text, meta } = parseTaskDescription(t.description);
      const isDone =
        t.status === "done" ||
        meta.lifecycleStatus === "completed" ||
        meta.lifecycleStatus === "approved";

      entry.totalAssigned += 1;
      if (isDone) entry.completedCount += 1;
      else entry.pendingCount += 1;

      entry.checklist.push({
        id: t.id,
        projectId: t.project_id,
        projectTitle: proj?.title ?? "Project",
        assignmentId: t.id,
        assignmentTitle: t.title,
        requirement: text || "Assignment details",
        completed: isDone,
        status: meta.lifecycleStatus ?? t.status,
        dueDate: t.due_date ? String(t.due_date).slice(0, 10) : null,
      });

      if (!t.due_date) {
        entry.missingItems.push({
          id: `${t.id}-due`,
          projectId: t.project_id,
          projectTitle: proj?.title ?? "Project",
          assignmentTitle: t.title,
          field: "Deadline",
          reason: "No due date specified for this collaborator's assignment.",
        });
      }
      if (!text || text.trim().length < 8) {
        entry.missingItems.push({
          id: `${t.id}-desc`,
          projectId: t.project_id,
          projectTitle: proj?.title ?? "Project",
          assignmentTitle: t.title,
          field: "Instructions",
          reason: "Assignment description is incomplete.",
        });
      }
      if (!meta.deliverables || meta.deliverables.length === 0) {
        entry.missingItems.push({
          id: `${t.id}-deliv`,
          projectId: t.project_id,
          projectTitle: proj?.title ?? "Project",
          assignmentTitle: t.title,
          field: "Deliverables",
          reason: "Expected deliverable files/outputs not listed.",
        });
      }
    }

    const result = Array.from(grouped.values()).map((c) => {
      const pct = c.totalAssigned > 0 ? Math.round((c.completedCount / c.totalAssigned) * 100) : 0;
      const progressStatus: CollaboratorProgressSummary["progressStatus"] =
        pct === 100
          ? "Completed"
          : c.missingItems.length > 0
          ? "Needs Attention"
          : pct >= 50
          ? "On Track"
          : "In Progress";
      return {
        ...c,
        completionPercentage: pct,
        progressStatus,
      };
    });

    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
