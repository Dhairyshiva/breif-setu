import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";
import {
  LIFECYCLE_STATUS_META,
  parseTaskDescription,
  serializeTaskDescription,
  type AssignmentLifecycleStatus,
  type ReviewHistoryEntry,
} from "@/lib/workflow/models";

const reviewActionSchema = z.object({
  taskId: z.string().uuid(),
  action: z.enum([
    "mark_for_review",
    "save_edits",
    "request_revision",
    "approve",
    "complete",
  ]),
  title: z.string().min(2).max(160).optional(),
  description: z.string().max(4000).optional(),
  dueDate: z.string().nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  assigneeId: z.string().uuid().nullable().optional(),
  reviewComments: z.string().max(2000).default(""),
  responsibilities: z.array(z.string()).optional(),
  deliverables: z.array(z.string()).optional(),
  requiredSkills: z.array(z.string()).optional(),
  submissionInstructions: z.string().optional(),
  evaluationCriteria: z.string().optional(),
  linkedAssessmentId: z.string().uuid().nullable().optional(),
});

function detectTaskMissingInfo(task: any, projectBrief: any, textDesc: string, meta: any) {
  const missing: Array<{
    field: string;
    tier: "mandatory" | "recommended" | "optional";
    reason: string;
    owner: "agency" | "freelancer";
    resolved: boolean;
  }> = [];

  if (!textDesc || textDesc.trim().length < 10) {
    missing.push({
      field: "Assignment Description",
      tier: "mandatory",
      reason: "Freelancers need clear scope and instructions before execution.",
      owner: "agency",
      resolved: false,
    });
  }
  if (!task.due_date) {
    missing.push({
      field: "Assignment Deadline",
      tier: "mandatory",
      reason: "A firm due date is required to track sprint milestones.",
      owner: "agency",
      resolved: false,
    });
  }
  if (!task.assignee_id) {
    missing.push({
      field: "Assigned Freelancer",
      tier: "mandatory",
      reason: "Responsibility must be assigned to a specific team member or freelancer.",
      owner: "agency",
      resolved: false,
    });
  }
  if (!meta.deliverables || meta.deliverables.length === 0) {
    missing.push({
      field: "Deliverables Checklist",
      tier: "mandatory",
      reason: "Exact output files or deliverables are not specified.",
      owner: "agency",
      resolved: false,
    });
  }
  if (!meta.evaluationCriteria) {
    missing.push({
      field: "Evaluation & Acceptance Criteria",
      tier: "recommended",
      reason: "Clear review criteria prevent subjective rework.",
      owner: "agency",
      resolved: false,
    });
  }
  if (!meta.linkedAssessmentId) {
    missing.push({
      field: "Related Skill Assessment",
      tier: "optional",
      reason: "Linking a practical test helps verify candidate readiness.",
      owner: "agency",
      resolved: false,
    });
  }
  const briefMissing: string[] = projectBrief?.structured_data?.missingFields ?? [];
  for (const bf of briefMissing.slice(0, 3)) {
    missing.push({
      field: `Project Brief: ${bf}`,
      tier: "recommended",
      reason: "Flagged as incomplete in the parent project brief.",
      owner: "agency",
      resolved: false,
    });
  }
  return missing;
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { supabase, userId } = auth.ctx;
    const { searchParams } = new URL(req.url);
    const projectIdFilter = searchParams.get("projectId");

    let projQuery = supabase
      .from("projects")
      .select("id, title, agency_id, freelancer_id, project_briefs(structured_data)")
      .or(`agency_id.eq.${userId},freelancer_id.eq.${userId}`);

    if (projectIdFilter) {
      projQuery = projQuery.eq("id", projectIdFilter);
    }

    const { data: projects, error: pErr } = await projQuery;
    if (pErr) return fail("BAD_REQUEST", pErr.message, 400);
    if (!projects || projects.length === 0) return ok([]);

    const projIds = projects.map((p) => p.id);
    const { data: tasks, error: tErr } = await supabase
      .from("tasks")
      .select("*")
      .in("project_id", projIds)
      .order("updated_at", { ascending: false });

    if (tErr) return fail("BAD_REQUEST", tErr.message, 400);

    const projMap = new Map(projects.map((p) => [p.id, p]));
    const items = (tasks ?? []).map((t) => {
      const proj = projMap.get(t.project_id);
      const { text, meta } = parseTaskDescription(t.description);
      const missingChecklist = detectTaskMissingInfo(
        t,
        (proj as any)?.project_briefs,
        text,
        meta
      );
      return {
        ...t,
        cleanDescription: text,
        projectTitle: proj?.title ?? "Project",
        meta: {
          ...meta,
          missingChecklist,
          reviewHistory: meta.reviewHistory ?? [],
        },
      };
    });

    return ok(items);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = reviewActionSchema.parse(body);
    const { supabase, userId, fullName, role } = auth.ctx;

    const { data: existingTask, error: fetchErr } = await supabase
      .from("tasks")
      .select("*, projects!inner(id, title, agency_id, freelancer_id, project_briefs(structured_data))")
      .eq("id", parsed.taskId)
      .single();

    if (fetchErr || !existingTask) {
      return fail("NOT_FOUND", "Assignment not found or access denied.", 404);
    }

    const project = (existingTask as any).projects;
    const isAgencyOwner = project?.agency_id === userId;
    const isAssignedFreelancer =
      project?.freelancer_id === userId || existingTask.assignee_id === userId;

    if (!isAgencyOwner && !isAssignedFreelancer) {
      return fail("FORBIDDEN", "Not authorized to review or edit this assignment.", 403);
    }

    if (
      (parsed.action === "approve" ||
        parsed.action === "complete" ||
        parsed.action === "request_revision") &&
      role !== "agency"
    ) {
      return fail("FORBIDDEN", "Only the agency can approve, complete, or request revisions.", 403);
    }

    const { text: prevText, meta: prevMeta } = parseTaskDescription(existingTask.description);
    const nextText = parsed.description !== undefined ? parsed.description : prevText;

    const actionToStatus: Record<typeof parsed.action, AssignmentLifecycleStatus> = {
      mark_for_review: "under_review",
      save_edits: prevMeta.lifecycleStatus ?? "under_review",
      request_revision: "revision_required",
      approve: "approved",
      complete: "completed",
    };

    const nextLifecycle = actionToStatus[parsed.action];
    const nowIso = new Date().toISOString();

    const updatedMeta = {
      ...prevMeta,
      lifecycleStatus: nextLifecycle,
      ...(parsed.responsibilities !== undefined ? { responsibilities: parsed.responsibilities } : {}),
      ...(parsed.deliverables !== undefined ? { deliverables: parsed.deliverables } : {}),
      ...(parsed.requiredSkills !== undefined ? { requiredSkills: parsed.requiredSkills } : {}),
      ...(parsed.submissionInstructions !== undefined
        ? { submissionInstructions: parsed.submissionInstructions }
        : {}),
      ...(parsed.evaluationCriteria !== undefined
        ? { evaluationCriteria: parsed.evaluationCriteria }
        : {}),
      ...(parsed.linkedAssessmentId !== undefined
        ? { linkedAssessmentId: parsed.linkedAssessmentId }
        : {}),
      reviewComments: parsed.reviewComments || prevMeta.reviewComments || "",
      reviewedBy: fullName || auth.ctx.email,
      reviewedAt: nowIso,
    };

    const tempTaskForCheck = {
      ...existingTask,
      due_date: parsed.dueDate !== undefined ? parsed.dueDate : existingTask.due_date,
      assignee_id: parsed.assigneeId !== undefined ? parsed.assigneeId : existingTask.assignee_id,
    };
    const missingChecklist = detectTaskMissingInfo(
      tempTaskForCheck,
      project?.project_briefs,
      nextText,
      updatedMeta
    );

    const historyEntry: ReviewHistoryEntry = {
      id: crypto.randomUUID(),
      status:
        nextLifecycle === "revision_required" ||
        nextLifecycle === "approved" ||
        nextLifecycle === "completed"
          ? nextLifecycle
          : "under_review",
      reviewerId: userId,
      reviewerName: fullName || auth.ctx.email,
      reviewedAt: nowIso,
      comments:
        parsed.reviewComments ||
        (parsed.action === "save_edits"
          ? "Updated assignment details during review."
          : `Marked assignment as ${LIFECYCLE_STATUS_META[nextLifecycle].label}.`),
      missingItems: missingChecklist.map((m) => m.field),
    };

    updatedMeta.missingChecklist = missingChecklist;
    updatedMeta.reviewHistory = [historyEntry, ...(prevMeta.reviewHistory ?? [])].slice(0, 25);

    const dbStatus = LIFECYCLE_STATUS_META[nextLifecycle].dbStatus;
    const serializedDescription = serializeTaskDescription(nextText, updatedMeta);

    const updatePayload: Record<string, unknown> = {
      status: dbStatus,
      description: serializedDescription,
    };
    if (parsed.title !== undefined) updatePayload.title = parsed.title;
    if (parsed.priority !== undefined) updatePayload.priority = parsed.priority;
    if (parsed.assigneeId !== undefined) updatePayload.assignee_id = parsed.assigneeId;
    if (parsed.dueDate !== undefined) {
      updatePayload.due_date = parsed.dueDate ? new Date(parsed.dueDate).toISOString() : null;
    }

    const { data: savedTask, error: updErr } = await supabase
      .from("tasks")
      .update(updatePayload)
      .eq("id", parsed.taskId)
      .select("*")
      .single();

    if (updErr || !savedTask) {
      return fail("BAD_REQUEST", updErr?.message ?? "Failed to save review changes.", 400);
    }

    // Record notification event in project messages
    const notifType =
      parsed.action === "request_revision" ? "changes_requested" : "review_submitted";
    await supabase.from("messages").insert({
      project_id: existingTask.project_id,
      sender_id: userId,
      content: `[Review] ${savedTask.title}: ${historyEntry.comments}`,
      attachments: [
        {
          type: "notification",
          notificationType: notifType,
          taskId: savedTask.id,
          status: nextLifecycle,
          reviewerName: historyEntry.reviewerName,
        },
      ],
    });

    return ok({
      task: savedTask,
      cleanDescription: nextText,
      meta: updatedMeta,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
