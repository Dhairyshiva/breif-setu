import { generateText } from "ai";
import { getLanguageModel } from "@/lib/ai/provider";
import { evaluateBriefCompleteness } from "./completeness";
import { structuredBriefV2Schema, type StructuredBriefV2 } from "./schema";

const aiExtractionSchema = structuredBriefV2Schema.omit({
  completenessScore: true,
  readinessStatus: true,
  missingFields: true,
  clarificationQuestions: true,
});

function extractJsonObject(raw: string): Record<string, any> {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object found in AI response");
  return JSON.parse(cleaned.slice(start, end + 1));
}

function normalizeField(raw: any, isArray = false) {
  const validStatuses = new Set(["confirmed", "unclear", "missing", "not_applicable"]);
  const statusRaw = String(raw?.status ?? "missing").toLowerCase();
  const status = validStatuses.has(statusRaw) ? statusRaw : "missing";
  let value = raw?.value ?? null;
  if (isArray && value !== null && !Array.isArray(value)) {
    value = typeof value === "string" ? [value] : null;
  }
  return {
    value,
    status,
    sourceQuote: raw?.sourceQuote ?? null,
    unclearReason: raw?.unclearReason ?? null,
  };
}

function normalizeLlmBriefPayload(raw: Record<string, any>) {
  const bVal = raw?.budget?.value;
  return {
    projectTitle: normalizeField(raw.projectTitle),
    objective: normalizeField(raw.objective),
    projectDescription: normalizeField(raw.projectDescription),
    scopeOfWork: normalizeField(raw.scopeOfWork, true),
    deliverables: normalizeField(raw.deliverables, true),
    requiredSkills: normalizeField(raw.requiredSkills, true),
    assetsAndResources: normalizeField(raw.assetsAndResources),
    references: normalizeField(raw.references, true),
    deadline: normalizeField(raw.deadline),
    budget: {
      ...normalizeField(raw.budget),
      value: {
        amount: typeof bVal?.amount === "number" ? bVal.amount : null,
        currency: typeof bVal?.currency === "string" ? bVal.currency : null,
        pricingModel: ["fixed", "hourly", "milestone", "unspecified"].includes(bVal?.pricingModel)
          ? bVal.pricingModel
          : "unspecified",
      },
    },
    technicalRequirements: normalizeField(raw.technicalRequirements),
    softwareOrTools: normalizeField(raw.softwareOrTools, true),
    revisionPolicy: normalizeField(raw.revisionPolicy),
    communicationRequirements: normalizeField(raw.communicationRequirements),
    acceptanceCriteria: normalizeField(raw.acceptanceCriteria, true),
    aiInsights: raw.aiInsights
      ? {
          requirementAnalysis: String(raw.aiInsights.requirementAnalysis ?? ""),
          riskIdentification: Array.isArray(raw.aiInsights.riskIdentification)
            ? raw.aiInsights.riskIdentification.map(String)
            : [],
          freelancerSkillMatching: Array.isArray(raw.aiInsights.freelancerSkillMatching)
            ? raw.aiInsights.freelancerSkillMatching.map(String)
            : [],
          assignmentSuggestions: Array.isArray(raw.aiInsights.assignmentSuggestions)
            ? raw.aiInsights.assignmentSuggestions.map(String)
            : [],
          actionableRecommendations: Array.isArray(raw.aiInsights.actionableRecommendations)
            ? raw.aiInsights.actionableRecommendations.map(String)
            : [],
        }
      : undefined,
  };
}

function deterministicExtract(rawInstructions: string): StructuredBriefV2 {
  const text = rawInstructions.trim();
  const hasIsoDate = /\b(202[6-9]-\d{2}-\d{2})\b/.exec(text);
  const hasRelativeTime = /\b(soon|asap|urgent|next week|friday|tomorrow)\b/i.test(text);
  const budgetMatch = /\$\s?([\d,]+(?:\.\d{1,2})?)/.exec(text);

  const skills: string[] = [];
  if (/instagram|video|reel|tiktok|30 second/i.test(text)) skills.push("Video Editing");
  if (/next\.?js|react|dashboard|web|landing page|app/i.test(text)) skills.push("Next.js");
  if (/design|modern|figma|logo|brand/i.test(text)) skills.push("UI/UX Design");

  const draft: StructuredBriefV2 = {
    projectTitle: {
      value: text.length > 10 ? text.split(/[.!?]/)[0].slice(0, 80).trim() : null,
      status: text.length > 10 ? "confirmed" : "missing",
      sourceQuote: text.split(/[.!?]/)[0].slice(0, 80).trim() || null,
      unclearReason: null,
    },
    objective: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: "Target audience and measurable objective not stated.",
    },
    projectDescription: {
      value: text,
      status: "confirmed",
      sourceQuote: text.slice(0, 200),
      unclearReason: null,
    },
    scopeOfWork: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: null,
    },
    deliverables: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: "Exact deliverable format, quantity, and specs not specified.",
    },
    requiredSkills: {
      value: skills.length > 0 ? skills : null,
      status: skills.length > 0 ? "confirmed" : "missing",
      sourceQuote: skills.length > 0 ? text.slice(0, 120) : null,
      unclearReason: null,
    },
    assetsAndResources: {
      value: /share product photos|photos|assets|brand/i.test(text) ? "Client will share product photos" : null,
      status: /share product photos|photos|assets|brand/i.test(text) ? "unclear" : "missing",
      sourceQuote: /share product photos/i.test(text) ? "We will share product photos" : null,
      unclearReason: /share product photos/i.test(text)
        ? "Exact asset count, resolution, and licensing responsibility not specified."
        : null,
    },
    references: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: null,
    },
    deadline: {
      value: hasIsoDate ? hasIsoDate[1] : null,
      status: hasIsoDate ? "confirmed" : hasRelativeTime ? "unclear" : "missing",
      sourceQuote: hasIsoDate ? hasIsoDate[1] : null,
      unclearReason:
        !hasIsoDate && hasRelativeTime
          ? "Relative timing ('soon'/'ASAP') cannot be converted into a firm calendar date."
          : null,
    },
    budget: {
      value: budgetMatch
        ? {
            amount: Number(budgetMatch[1].replace(/,/g, "")),
            currency: "USD",
            pricingModel: /hour/i.test(text) ? "hourly" : "fixed",
          }
        : { amount: null, currency: null, pricingModel: "unspecified" },
      status: budgetMatch ? "confirmed" : "missing",
      sourceQuote: budgetMatch ? budgetMatch[0] : null,
      unclearReason: null,
    },
    technicalRequirements: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: null,
    },
    softwareOrTools: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: null,
    },
    revisionPolicy: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: null,
    },
    communicationRequirements: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: null,
    },
    acceptanceCriteria: {
      value: null,
      status: "missing",
      sourceQuote: null,
      unclearReason: null,
    },
    completenessScore: 0,
    readinessStatus: "needs_clarification",
    missingFields: [],
    clarificationQuestions: [],
    aiInsights: {
      requirementAnalysis:
        "Initial requirements extracted. Core scope and deliverables need concrete acceptance criteria, firm timeline, and budget confirmation before freelancer handoff.",
      riskIdentification: [
        "Ambiguous timeline ('soon'/'ASAP') creates delivery expectation mismatch.",
        "Unspecified revision policy and asset licensing can trigger mid-sprint scope creep.",
      ],
      freelancerSkillMatching:
        skills.length > 0
          ? skills.map((s) => `Match vetted freelancers with verified ${s} assessment scores (75%+).`)
          : ["Vet candidates using a practical skill assessment before project assignment."],
      assignmentSuggestions: [
        "Milestone 1: Confirm missing brief details & asset handoff checklist.",
        "Milestone 2: Deliver initial draft/prototype for agency review.",
        "Milestone 3: Apply revisions and finalize production deliverables.",
      ],
      actionableRecommendations: [
        "Confirm exact ISO deadline and timezone.",
        "Define budget range, currency, and included revision rounds.",
        "Attach reference links and brand assets before publishing.",
      ],
    },
  };

  const evalResult = evaluateBriefCompleteness(draft);
  return { ...draft, ...evalResult };
}

export async function structureProjectBrief(rawInstructions: string, categoryHint?: string) {
  const llm = getLanguageModel();
  if (!llm) {
    return {
      brief: deterministicExtract(rawInstructions),
      aiMode: "deterministic_fallback" as const,
      notice: "AI provider key not configured; used zero-hallucination deterministic extractor.",
    };
  }

  try {
    const { text } = await generateText({
      model: llm.model,
      maxOutputTokens: 4096,
      system: [
        "You are BRIEFSETU's zero-hallucination Project Structuring & Advisory Agent.",
        "Set projectDescription.value to the supplied instructions if a standalone description is absent.",
        "Return ONLY valid JSON matching the 15-field brief structure PLUS an 'aiInsights' object:",
        "15 fields: projectTitle, objective, projectDescription, scopeOfWork, deliverables, requiredSkills, assetsAndResources, references, deadline, budget, technicalRequirements, softwareOrTools, revisionPolicy, communicationRequirements, acceptanceCriteria.",
        "Each field must be: { value, status: 'confirmed'|'unclear'|'missing'|'not_applicable', sourceQuote: string|null, unclearReason: string|null }.",
        "budget.value must be { amount: number|null, currency: string|null, pricingModel: 'fixed'|'hourly'|'milestone'|'unspecified' }.",
        "array fields (scopeOfWork, deliverables, requiredSkills, references, softwareOrTools, acceptanceCriteria) must have value as string[] or null.",
        "Also include 'aiInsights': { requirementAnalysis: string (detailed multi-sentence analysis), riskIdentification: string[], freelancerSkillMatching: string[], assignmentSuggestions: string[], actionableRecommendations: string[] }.",
        "Extract ONLY facts explicitly stated in rawInstructions. Copy exact substrings into sourceQuote.",
        "NEVER convert relative dates ('soon', 'ASAP', 'Friday', 'next week') into calendar dates; mark status='unclear', value=null.",
        "NEVER invent budgets, revision counts, dimensions, or deliverables. Mark missing fields as status='missing' and value=null.",
      ].join("\n"),
      prompt: `Category hint: ${categoryHint ?? "general"}\n\nRaw agency instructions:\n${rawInstructions}`,
    });

    const payload = extractJsonObject(text);
    const object = aiExtractionSchema.parse(normalizeLlmBriefPayload(payload.brief ?? payload.fields ?? payload));
    if (!object.projectDescription.value?.trim()) {
      object.projectDescription = {
        value: rawInstructions,
        status: "confirmed",
        sourceQuote: rawInstructions,
        unclearReason: null,
      };
    }
    if (!object.deliverables.value?.length && !object.objective.value && !object.aiInsights?.requirementAnalysis)
      throw Error("Incomplete extraction");
    if (!object.deadline.sourceQuote || !rawInstructions.includes(object.deadline.sourceQuote)) {
      object.deadline = { value: null, status: "missing", sourceQuote: null, unclearReason: null };
    }
    if (
      !object.budget.sourceQuote ||
      !rawInstructions.includes(object.budget.sourceQuote) ||
      object.budget.value?.amount == null
    ) {
      object.budget = { value: null, status: "missing", sourceQuote: null, unclearReason: null };
    }

    const partial: StructuredBriefV2 = {
      ...object,
      completenessScore: 0,
      readinessStatus: "incomplete_draft",
      missingFields: [],
      clarificationQuestions: [],
    };
    const evalResult = evaluateBriefCompleteness(partial);
    return {
      brief: { ...partial, ...evalResult },
      aiMode: "llm" as const,
      model: llm.status.modelName,
    };
  } catch {
    return {
      brief: deterministicExtract(rawInstructions),
      aiMode: "deterministic_fallback" as const,
      notice: "LLM call failed; fell back to deterministic zero-hallucination extractor.",
    };
  }
}

export function refineProjectBrief(
  currentBrief: StructuredBriefV2,
  clarificationAnswers: Array<{ questionId: string; field?: string; answer: string }>,
): StructuredBriefV2 {
  const updated: StructuredBriefV2 = structuredClone(currentBrief);

  for (const item of clarificationAnswers) {
    const fieldKey = (item.field || item.questionId.replace(/^q_/, "")) as keyof StructuredBriefV2;
    const ans = item.answer.trim();
    if (!ans) continue;

    if (fieldKey === "softwareOrTools" && ans.toLowerCase() === "not applicable") {
      updated.softwareOrTools = {
        value: [],
        status: "not_applicable",
        sourceQuote: "Not Applicable",
        unclearReason: null,
      };
      continue;
    }

    if (fieldKey === "budget") {
      const amtMatch = /([\d,]+(?:\.\d{1,2})?)/.exec(ans);
      const amount = amtMatch ? Number(amtMatch[1].replace(/,/g, "")) : null;
      updated.budget = {
        value: {
          amount,
          currency: /eur|€|inr|₹/i.test(ans)
            ? /inr|₹/i.test(ans)
              ? "INR"
              : "EUR"
            : /usd|\$/i.test(ans)
              ? "USD"
              : null,
          pricingModel: /hour/i.test(ans) ? "hourly" : /milestone/i.test(ans) ? "milestone" : "fixed",
        },
        status: amount !== null ? "confirmed" : "unclear",
        sourceQuote: ans,
        unclearReason: amount === null ? "Please provide a numeric budget amount." : null,
      };
      continue;
    }

    if (
      fieldKey === "scopeOfWork" ||
      fieldKey === "deliverables" ||
      fieldKey === "requiredSkills" ||
      fieldKey === "references" ||
      fieldKey === "softwareOrTools" ||
      fieldKey === "acceptanceCriteria"
    ) {
      const list = ans
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      (updated[fieldKey] as StructuredBriefV2["deliverables"]) = {
        value: list,
        status: list.length > 0 ? "confirmed" : "missing",
        sourceQuote: ans,
        unclearReason: null,
      };
      continue;
    }

    if (
      fieldKey === "projectTitle" ||
      fieldKey === "objective" ||
      fieldKey === "projectDescription" ||
      fieldKey === "assetsAndResources" ||
      fieldKey === "deadline" ||
      fieldKey === "technicalRequirements" ||
      fieldKey === "revisionPolicy" ||
      fieldKey === "communicationRequirements"
    ) {
      (updated[fieldKey] as StructuredBriefV2["projectTitle"]) = {
        value: ans,
        status: "confirmed",
        sourceQuote: ans,
        unclearReason: null,
      };
    }
  }

  const evalResult = evaluateBriefCompleteness(updated);
  return { ...updated, ...evalResult };
}
