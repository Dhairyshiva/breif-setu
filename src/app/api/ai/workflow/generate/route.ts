import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { ok, handleApiError } from "@/lib/api/response";
import { structureProjectBrief } from "@/lib/agents/project-structuring";
import { generateSkillAssessment } from "@/lib/agents/skill-assessment";

const generateWorkflowSchema = z.object({
  title: z.string().min(3).max(160),
  rawInstructions: z.string().min(10),
  categoryHint: z.string().optional(),
});

/**
 * Generates an editable 3-part draft bundle:
 * Project Brief -> Assignment -> Skill Assessment/Test
 * Never auto-publishes; agency reviews and edits all 3 before saving.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = generateWorkflowSchema.parse(body);

    const briefResult = await structureProjectBrief(parsed.rawInstructions, parsed.categoryHint);
    if (briefResult.aiMode !== "llm") throw Error("Brief generation unavailable. Check the AI provider.");
    const brief = briefResult.brief;
    const skills =
      Array.isArray(brief.requiredSkills.value) && brief.requiredSkills.value.length > 0
        ? brief.requiredSkills.value
        : [];

    const deliverables =
      Array.isArray(brief.deliverables.value) && brief.deliverables.value.length > 0
        ? brief.deliverables.value
        : [];

    const assignmentDraft = {
      title: `${parsed.title} — Primary Implementation Assignment`,
      description: brief.projectDescription.value || parsed.rawInstructions,
      responsibilities: brief.aiInsights?.assignmentSuggestions ?? [
        "Review project brief and flag unclear details early",
        "Execute core deliverables according to acceptance criteria",
      ],
      requiredSkills: skills,
      deliverables,
      deadline: brief.deadline.value ?? "",
      priority: "high" as const,
      submissionInstructions: "Submit deliverable links/files and summary notes, then mark status Under Review.",
      evaluationCriteria:
        Array.isArray(brief.acceptanceCriteria.value) && brief.acceptanceCriteria.value.length > 0
          ? brief.acceptanceCriteria.value.join("; ")
          : "Meets all structured brief objectives and passes agency review.",
    };

    const assessmentDraft = await generateSkillAssessment({
      agencyRequirements: parsed.rawInstructions,
      requiredSkills: skills.length ? skills : [parsed.title],
      desiredSkillLevel: "intermediate",
      passingThreshold: 75,
      questionCount: 4,
      rubric: [
        {
          criterion: "Brief & Requirement Execution",
          weight: 50,
          description: assignmentDraft.evaluationCriteria,
          isCritical: true,
          criticalFloorPoints: 50,
        },
        {
          criterion: "Technical & Craft Quality",
          weight: 50,
          description: `Practical proficiency in ${skills.join(", ")}`,
          isCritical: false,
          criticalFloorPoints: 0,
        },
      ],
    });

    return ok({
      aiMode: briefResult.aiMode,
      brief,
      assignment: assignmentDraft,
      assessment: {
        title: `${parsed.title} — Skill Verification Test`,
        purpose: `Verify candidate readiness in ${skills.join(", ")} before kickoff.`,
        difficulty: "intermediate" as const,
        passingScore: 75,
        timeLimitMinutes: 20,
        ...assessmentDraft,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
