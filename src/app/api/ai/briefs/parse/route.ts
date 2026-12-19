import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { aiParseBriefRequestSchema, structuredBriefDataSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

/**
 * AI Integration Contract Endpoint:
 * Accepts raw agency prompt + optional context, validates output against
 * `structuredBriefDataSchema`, and optionally persists to `project_briefs`.
 * The AI developer can swap `buildFallbackStructuredBrief` with their LLM call.
 */
function buildStructuredBriefFromPrompt(
  rawPrompt: string,
  context?: {
    industry?: string;
    budgetRange?: string;
    deadline?: string;
  },
) {
  const trimmed = rawPrompt.trim();
  return structuredBriefDataSchema.parse({
    summary: trimmed.slice(0, 280),
    objectives: [
      "Clarify scope and acceptance criteria before implementation",
      "Deliver production-ready milestones on schedule",
    ],
    deliverables: [
      {
        title: "Core Implementation",
        description: trimmed,
        acceptanceCriteria: [
          "All requirements verified against structured brief",
          "Code and documentation handed over cleanly",
        ],
      },
    ],
    requiredSkills: context?.industry ? [context.industry, "TypeScript"] : ["TypeScript"],
    timelineMilestones: [
      {
        phase: "Discovery & Architecture",
        durationDays: 3,
        deliverables: ["Approved technical spec"],
      },
      {
        phase: "Build & QA",
        durationDays: 10,
        deliverables: ["Core Implementation"],
      },
    ],
    risksAndAssumptions: [
      context?.deadline
        ? `Target deadline context: ${context.deadline}`
        : "Timeline assumes timely agency feedback",
    ],
  });
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = aiParseBriefRequestSchema.parse(body);

    const structuredData = buildStructuredBriefFromPrompt(parsed.rawPrompt, parsed.context);

    if (parsed.projectId) {
      const { data: owned } = await auth.ctx.supabase
        .from("projects")
        .select("id")
        .eq("id", parsed.projectId)
        .eq("agency_id", auth.ctx.userId)
        .maybeSingle();
      if (!owned) return fail("FORBIDDEN", "Project unavailable", 403);
      const { data: existing } = await auth.ctx.supabase
        .from("project_briefs")
        .select("id, version")
        .eq("project_id", parsed.projectId)
        .single();

      if (existing) {
        const { data: updated, error } = await auth.ctx.supabase
          .from("project_briefs")
          .update({
            version: existing.version + 1,
            raw_prompt: parsed.rawPrompt,
            structured_data: structuredData,
            ai_model: "contract-v1",
            approved_by_agency: false,
          })
          .eq("project_id", parsed.projectId)
          .select("*")
          .single();

        if (error) return fail("BAD_REQUEST", error.message, 400);
        return ok({ structuredData, brief: updated });
      }

      const { data: created, error } = await auth.ctx.supabase
        .from("project_briefs")
        .insert({
          project_id: parsed.projectId,
          version: 1,
          raw_prompt: parsed.rawPrompt,
          structured_data: structuredData,
          ai_model: "contract-v1",
          approved_by_agency: false,
        })
        .select("*")
        .single();

      if (error) return fail("BAD_REQUEST", error.message, 400);
      return ok({ structuredData, brief: created }, 201);
    }

    return ok({ structuredData, brief: null });
  } catch (error) {
    return handleApiError(error);
  }
}
