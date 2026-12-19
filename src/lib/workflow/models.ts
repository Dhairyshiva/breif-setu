export type AssignmentLifecycleStatus =
  | "draft"
  | "published"
  | "pending_acceptance"
  | "accepted"
  | "in_progress"
  | "submitted"
  | "under_review"
  | "revision_required"
  | "approved"
  | "completed";

export const LIFECYCLE_STATUS_META: Record<
  AssignmentLifecycleStatus,
  {
    label: string;
    variant: "default" | "blue" | "warning" | "success";
    dbStatus: "todo" | "in_progress" | "review" | "done";
  }
> = {
  draft: { label: "Draft", variant: "default", dbStatus: "todo" },
  published: { label: "Published", variant: "blue", dbStatus: "todo" },
  pending_acceptance: { label: "Pending Acceptance", variant: "warning", dbStatus: "todo" },
  accepted: { label: "Accepted", variant: "blue", dbStatus: "todo" },
  in_progress: { label: "In Progress", variant: "blue", dbStatus: "in_progress" },
  submitted: { label: "Submitted", variant: "warning", dbStatus: "review" },
  under_review: { label: "Under Review", variant: "warning", dbStatus: "review" },
  revision_required: { label: "Revision Required", variant: "warning", dbStatus: "review" },
  approved: { label: "Approved", variant: "success", dbStatus: "done" },
  completed: { label: "Completed", variant: "success", dbStatus: "done" },
};

export interface ReviewHistoryEntry {
  id: string;
  status: "under_review" | "revision_required" | "approved" | "completed";
  reviewerId: string;
  reviewerName: string;
  reviewedAt: string;
  comments: string;
  missingItems: string[];
}

export interface AssignmentDetailsPayload {
  lifecycleStatus: AssignmentLifecycleStatus;
  responsibilities?: string[];
  requiredSkills?: string[];
  deliverables?: string[];
  submissionInstructions?: string;
  evaluationCriteria?: string;
  linkedAssessmentId?: string | null;
  reviewComments?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewHistory?: ReviewHistoryEntry[];
  missingChecklist?: Array<{
    field: string;
    tier: "mandatory" | "recommended" | "optional";
    reason: string;
    owner: "agency" | "freelancer";
    resolved: boolean;
  }>;
}

export interface MissingInfoRecord {
  id: string;
  projectId: string;
  projectTitle: string;
  assignmentId?: string;
  assignmentTitle?: string;
  field: string;
  tier: "mandatory" | "recommended" | "optional";
  whyRequired: string;
  owner: "Agency" | "Freelancer";
  status: "open" | "resolved";
  identifiedAt: string;
  currentValue?: string;
}

export interface PlatformNotification {
  communityId?: string;
  assessmentId?: string;
  id: string;
  type:
    | "assignment_invite"
    | "project_invite"
    | "review_submitted"
    | "changes_requested"
    | "assignment_updated"
    | "message_received"
    | "deadline_approaching";
  title: string;
  description: string;
  projectId?: string;
  assignmentId?: string;
  requiresResponse: boolean;
  responseStatus: "pending_response" | "accepted" | "rejected" | "cancelled" | "info";
  rejectionReason?: string;
  createdAt: string;
  read: boolean;
}

const META_MARKER = "\n<!--BRIEFSETU_META:";
const META_END = "-->";

export function parseTaskDescription(raw?: string | null): {
  text: string;
  meta: AssignmentDetailsPayload;
} {
  const input = (raw ?? "").replace(/^\[STAGE:(assigned|revision_required)\]\s*/, "");
  const idx = input.indexOf(META_MARKER);
  if (idx === -1) {
    return {
      text: input,
      meta: { lifecycleStatus: "pending_acceptance" },
    };
  }
  const text = input.slice(0, idx).trim();
  const rest = input.slice(idx + META_MARKER.length);
  const endIdx = rest.indexOf(META_END);
  const jsonStr = endIdx === -1 ? rest : rest.slice(0, endIdx);
  try {
    const parsed = JSON.parse(jsonStr) as AssignmentDetailsPayload;
    return { text, meta: parsed };
  } catch {
    return { text, meta: { lifecycleStatus: "pending_acceptance" } };
  }
}

export function serializeTaskDescription(
  text: string,
  meta: AssignmentDetailsPayload
): string {
  const cleanText = text.trim();
  return `${cleanText}${META_MARKER}${JSON.stringify(meta)}${META_END}`;
}
