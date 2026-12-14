export type WorkflowStatus =
  | "pending"
  | "assigned"
  | "in_progress"
  | "under_review"
  | "revision_required"
  | "completed";

export const WORKFLOW_STATUS_META: Record<
  WorkflowStatus,
  { label: string; variant: "default" | "blue" | "warning" | "success" | "danger"; dbStatus: "todo" | "in_progress" | "review" | "done" }
> = {
  pending: { label: "Pending", variant: "default", dbStatus: "todo" },
  assigned: { label: "Assigned", variant: "blue", dbStatus: "todo" },
  in_progress: { label: "In Progress", variant: "blue", dbStatus: "in_progress" },
  under_review: { label: "Under Review", variant: "warning", dbStatus: "review" },
  revision_required: { label: "Revision Required", variant: "danger", dbStatus: "review" },
  completed: { label: "Completed", variant: "success", dbStatus: "done" },
};

const STAGE_PREFIX_RE = /^\[STAGE:(assigned|revision_required)\]\s*/;

export function toWorkflowStatus(task: {
  status?: string | null;
  description?: string | null;
  assignee_id?: string | null;
}): WorkflowStatus {
  const desc = task.description ?? "";
  const match = STAGE_PREFIX_RE.exec(desc);
  if (task.status === "done") return "completed";
  if (task.status === "review") {
    return match?.[1] === "revision_required" ? "revision_required" : "under_review";
  }
  if (task.status === "in_progress") return "in_progress";
  if (match?.[1] === "assigned" || task.assignee_id) return "assigned";
  return "pending";
}

export function stripStagePrefix(description?: string | null): string {
  return (description ?? "").replace(STAGE_PREFIX_RE, "");
}

export function toDbTaskUpdate(workflowStatus: WorkflowStatus, currentDescription?: string | null) {
  const cleanDesc = stripStagePrefix(currentDescription);
  const meta = WORKFLOW_STATUS_META[workflowStatus];
  const prefix =
    workflowStatus === "assigned" || workflowStatus === "revision_required"
      ? `[STAGE:${workflowStatus}] `
      : "";
  return {
    status: meta.dbStatus,
    description: `${prefix}${cleanDesc}`.trim(),
  };
}
