import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { parseTaskDescription, type MissingInfoRecord } from "@/lib/workflow/models";
import { evaluateBriefCompleteness } from "@/lib/agents/project-structuring/completeness";

const patchMissingSchema = z.object({
  projectId: z.string().uuid(),
  field: z.string().min(1),
  value: z.string().optional(),
  markResolved: z.boolean().default(false),
});

const FIELD_METADATA: Record<
  string,
  { tier: "mandatory" | "recommended" | "optional"; why: string; owner: "Agency" | "Freelancer" }
> = {
  deadline: {
    tier: "mandatory",
    why: "Freelancers need a firm ISO deadline and timezone to plan milestones.",
    owner: "Agency",
  },
  budget: {
    tier: "mandatory",
    why: "Confirmed budget and pricing model are required before starting work.",
    owner: "Agency",
  },
  deliverables: {
    tier: "mandatory",
    why: "Explicit deliverables prevent scope creep and ambiguity.",
    owner: "Agency",
  },
  scopeOfWork: {
    tier: "mandatory",
    why: "Defines what is in scope and out of scope for the sprint.",
    owner: "Agency",
  },
  objective: {
    tier: "mandatory",
    why: "Clarifies the measurable business goal and target audience.",
    owner: "Agency",
  },
  acceptanceCriteria: {
    tier: "mandatory",
    why: "Defines objective criteria for final work approval.",
    owner: "Agency",
  },
  requiredSkills: {
    tier: "recommended",
    why: "Used to match and assess qualified freelancers.",
    owner: "Agency",
  },
  assetsAndResources: {
    tier: "recommended",
    why: "Clarifies which files the agency provides vs. freelancer sources.",
    owner: "Agency",
  },
  technicalRequirements: {
    tier: "recommended",
    why: "Specifies dimensions, stack, browser/device targets, or formats.",
    owner: "Agency",
  },
  revisionPolicy: {
    tier: "recommended",
    why: "Sets clear expectations on included revision rounds.",
    owner: "Agency",
  },
  softwareOrTools: {
    tier: "optional",
    why: "Specifies required tools (e.g. Premiere Pro, Figma, Next.js).",
    owner: "Agency",
  },
  references: {
    tier: "optional",
    why: "Style or competitor examples accelerate creative alignment.",
    owner: "Agency",
  },
  communicationRequirements: {
    tier: "optional",
    why: "Sets preferred check-in cadence and channels.",
    owner: "Agency",
  },
};

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { supabase, userId } = auth.ctx;

    const { data: projects, error } = await supabase
      .from("projects")
      .select("id, title, created_at, updated_at, project_briefs(id, structured_data, updated_at)")
      .or(`agency_id.eq.${userId},freelancer_id.eq.${userId}`)
      .order("updated_at", { ascending: false });

    if (error) return fail("BAD_REQUEST", error.message, 400);

    const records: MissingInfoRecord[] = [];

    for (const p of projects ?? []) {
      const brief = (p as any).project_briefs;
      const sd = brief?.structured_data;
      const resolvedMap: Record<string, boolean> = sd?.resolvedAlerts ?? {};
      const identifiedAt = (brief?.updated_at ?? p.updated_at ?? p.created_at).slice(0, 10);

      if (sd && Array.isArray(sd.missingFields)) {
        for (const field of sd.missingFields as string[]) {
          const meta = FIELD_METADATA[field] ?? {
            tier: "recommended",
            why: `Complete '${field}' to reach 100% project readiness.`,
            owner: "Agency",
          };
          records.push({
            id: `${p.id}::${field}`,
            projectId: p.id,
            projectTitle: p.title,
            field,
            tier: meta.tier,
            whyRequired: meta.why,
            owner: meta.owner,
            status: resolvedMap[field] ? "resolved" : "open",
            identifiedAt,
          });
        }
      } else {
        records.push({
          id: `${p.id}::projectBrief`,
          projectId: p.id,
          projectTitle: p.title,
          field: "Structured Project Brief",
          tier: "mandatory",
          whyRequired: "No AI-structured project brief has been saved for this project yet.",
          owner: "Agency",
          status: resolvedMap.projectBrief ? "resolved" : "open",
          identifiedAt,
        });
      }
    }

    // Also inspect assignments (tasks) for missing deadlines/deliverables
    const projIds = (projects ?? []).map((p) => p.id);
    if (projIds.length > 0) {
      const projMap = new Map((projects ?? []).map((p) => [p.id, p]));
      const { data: tasks } = await supabase
        .from("tasks")
        .select("*")
        .in("project_id", projIds);

      for (const t of tasks ?? []) {
        const proj = projMap.get(t.project_id);
        const { text, meta } = parseTaskDescription(t.description);
        if (!t.due_date) {
          records.push({
            id: `${t.project_id}::task-deadline-${t.id}`,
            projectId: t.project_id,
            projectTitle: proj?.title ?? "Project",
            assignmentId: t.id,
            assignmentTitle: t.title,
            field: "Assignment Deadline",
            tier: "mandatory",
            whyRequired: "Assignment has no due date specified.",
            owner: "Agency",
            status: "open",
            identifiedAt: String(t.updated_at ?? t.created_at).slice(0, 10),
          });
        }
        if (!text || text.length < 8) {
          records.push({
            id: `${t.project_id}::task-desc-${t.id}`,
            projectId: t.project_id,
            projectTitle: proj?.title ?? "Project",
            assignmentId: t.id,
            assignmentTitle: t.title,
            field: "Assignment Instructions",
            tier: "mandatory",
            whyRequired: "Assignment lacks clear instructions for the freelancer.",
            owner: "Agency",
            status: "open",
            identifiedAt: String(t.updated_at ?? t.created_at).slice(0, 10),
          });
        }
        if (!meta.evaluationCriteria) {
          records.push({
            id: `${t.project_id}::task-criteria-${t.id}`,
            projectId: t.project_id,
            projectTitle: proj?.title ?? "Project",
            assignmentId: t.id,
            assignmentTitle: t.title,
            field: "Testing / Evaluation Criteria",
            tier: "recommended",
            whyRequired: "Evaluation criteria help freelancers validate work before submission.",
            owner: "Agency",
            status: "open",
            identifiedAt: String(t.updated_at ?? t.created_at).slice(0, 10),
          });
        }
      }
    }

    return ok(records);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = patchMissingSchema.parse(body);
    const { supabase } = auth.ctx;

    const { data: brief } = await supabase
      .from("project_briefs")
      .select("*")
      .eq("project_id", parsed.projectId)
      .single();

    if (!brief) {
      return fail("NOT_FOUND", "Project brief not found for this project.", 404);
    }

    const sd = { ...(brief.structured_data ?? {}) };
    const resolvedAlerts = { ...(sd.resolvedAlerts ?? {}) };

    if (parsed.value && parsed.value.trim()) {
      const f = parsed.field;
      if (f === "budget") {
        const num = Number(parsed.value.replace(/[^0-9.]/g, "")) || null;
        sd.budget = {
          value: { amount: num, currency: "USD", pricingModel: "fixed" },
          status: num ? "confirmed" : "unclear",
          sourceQuote: parsed.value,
          unclearReason: null,
        };
      } else if (
        ["scopeOfWork", "deliverables", "requiredSkills", "references", "softwareOrTools", "acceptanceCriteria"].includes(f)
      ) {
        sd[f] = {
          value: parsed.value.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean),
          status: "confirmed",
          sourceQuote: parsed.value,
          unclearReason: null,
        };
      } else if (sd[f] && typeof sd[f] === "object") {
        sd[f] = {
          value: parsed.value.trim(),
          status: "confirmed",
          sourceQuote: parsed.value.trim(),
          unclearReason: null,
        };
      }
      resolvedAlerts[f] = true;
    }

    if (parsed.markResolved) {
      resolvedAlerts[parsed.field] = true;
    }

    sd.resolvedAlerts = resolvedAlerts;

    let updatedData = sd;
    if (sd.projectTitle && sd.deadline && sd.budget) {
      const evalRes = evaluateBriefCompleteness(sd);
      updatedData = { ...sd, ...evalRes, resolvedAlerts };
    }

    const { data: saved, error } = await supabase
      .from("project_briefs")
      .update({
        version: (brief.version ?? 1) + 1,
        structured_data: updatedData,
      })
      .eq("project_id", parsed.projectId)
      .select("*")
      .single();

    if (error || !saved) {
      return fail("BAD_REQUEST", error?.message ?? "Failed to update missing info.", 400);
    }

    return ok(saved);
  } catch (error) {
    return handleApiError(error);
  }
}
