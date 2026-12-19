import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { createTaskSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { parseTaskDescription, serializeTaskDescription } from "@/lib/workflow/models";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data: authorized } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!authorized) return fail("FORBIDDEN", "Project unavailable", 403);
    const { data, error } = await auth.ctx.supabase
      .from("tasks")
      .select("*")
      .eq("project_id", projectId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) return fail("BAD_REQUEST", error.message, 400);

    const enriched = (data ?? []).map((t) => {
      const { text, meta } = parseTaskDescription(t.description);
      return { ...t, cleanDescription: text, meta };
    });

    return ok(enriched);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data: authorized } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!authorized) return fail("FORBIDDEN", "Project unavailable", 403);
    const body = await req.json();
    const parsed = createTaskSchema.parse(body);

    const hasRichMeta =
      parsed.responsibilities ||
      parsed.requiredSkills ||
      parsed.deliverables ||
      parsed.submissionInstructions ||
      parsed.evaluationCriteria ||
      parsed.linkedAssessmentId;

    const finalDescription =
      hasRichMeta || parsed.assigneeId
        ? serializeTaskDescription(parsed.description, {
            lifecycleStatus: parsed.assigneeId ? "pending_acceptance" : "published",
            responsibilities: parsed.responsibilities,
            requiredSkills: parsed.requiredSkills,
            deliverables: parsed.deliverables,
            submissionInstructions: parsed.submissionInstructions,
            evaluationCriteria: parsed.evaluationCriteria,
            linkedAssessmentId: parsed.linkedAssessmentId ?? null,
          })
        : parsed.description;

    const { data, error } = await auth.ctx.supabase
      .from("tasks")
      .insert({
        project_id: projectId,
        title: parsed.title,
        description: finalDescription,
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

    if (parsed.assigneeId) {
      await auth.ctx.supabase.from("messages").insert({
        project_id: projectId,
        sender_id: auth.ctx.userId,
        content: `New assignment "${parsed.title}" assigned and awaiting your acceptance.`,
        attachments: [
          {
            type: "notification",
            notificationType: "assignment_invite",
            taskId: data.id,
            responseStatus: "pending_response",
          },
        ],
      });
    }

    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
