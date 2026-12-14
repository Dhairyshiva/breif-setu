import type { ClarificationQuestion, StructuredBriefV2 } from "./schema";

const FIELD_WEIGHTS: Array<{
  key: keyof Pick<
    StructuredBriefV2,
    | "projectTitle"
    | "objective"
    | "projectDescription"
    | "scopeOfWork"
    | "deliverables"
    | "requiredSkills"
    | "assetsAndResources"
    | "deadline"
    | "budget"
    | "technicalRequirements"
    | "softwareOrTools"
    | "revisionPolicy"
    | "acceptanceCriteria"
  >;
  label: string;
  weight: number;
  priority: "blocking" | "important" | "nice_to_have";
  question: string;
  suggestedOptions: string[];
}> = [
  {
    key: "projectTitle",
    label: "Project Title",
    weight: 5,
    priority: "important",
    question: "What concise title should appear on this project brief?",
    suggestedOptions: [],
  },
  {
    key: "objective",
    label: "Objective",
    weight: 8,
    priority: "blocking",
    question: "What is the primary business goal and target audience for this project?",
    suggestedOptions: ["Product Launch", "Lead Generation", "Brand Awareness"],
  },
  {
    key: "projectDescription",
    label: "Project Description",
    weight: 7,
    priority: "important",
    question: "Can you provide a clear summary of the project background and context?",
    suggestedOptions: [],
  },
  {
    key: "scopeOfWork",
    label: "Scope of Work",
    weight: 10,
    priority: "blocking",
    question: "Which specific tasks or phases are in scope (and out of scope)?",
    suggestedOptions: ["Design + Build", "Editing + Color Grading", "Full-Stack MVP"],
  },
  {
    key: "deliverables",
    label: "Deliverables",
    weight: 14,
    priority: "blocking",
    question: "What exact final deliverables (quantity, format, files) must be handed over?",
    suggestedOptions: ["MP4 (1080x1920) + Project File", "Figma + Deployed Next.js App", "SVG + PNG Brand Kit"],
  },
  {
    key: "requiredSkills",
    label: "Required Skills",
    weight: 6,
    priority: "important",
    question: "Which specific skills or specializations must the freelancer have?",
    suggestedOptions: ["Video Editing", "Next.js & TypeScript", "Motion Graphics", "UI/UX Design"],
  },
  {
    key: "assetsAndResources",
    label: "Assets & Resources",
    weight: 9,
    priority: "important",
    question: "Which brand assets, footage, or credentials will the agency provide vs. freelancer source?",
    suggestedOptions: ["Agency provides all raw assets", "Freelancer sources stock assets", "Mixed"],
  },
  {
    key: "deadline",
    label: "Deadline",
    weight: 10,
    priority: "blocking",
    question: "What is the exact final due date (YYYY-MM-DD) and timezone?",
    suggestedOptions: ["2026-12-20", "2026-12-30", "2027-01-15"],
  },
  {
    key: "budget",
    label: "Budget",
    weight: 10,
    priority: "blocking",
    question: "What is the confirmed budget amount, currency, and pricing model (fixed/hourly)?",
    suggestedOptions: ["$500 USD fixed", "$1,500 USD fixed", "$2,500 USD fixed", "$60/hr hourly"],
  },
  {
    key: "technicalRequirements",
    label: "Technical Requirements",
    weight: 6,
    priority: "important",
    question: "Are there specific technical specs (aspect ratio, resolution, stack, hosting, browser targets)?",
    suggestedOptions: ["9:16 Vertical 1080x1920", "Next.js + Supabase + Vercel", "Web Responsive (Mobile + Desktop)"],
  },
  {
    key: "softwareOrTools",
    label: "Software or Tools",
    weight: 5,
    priority: "nice_to_have",
    question: "Are specific software tools or file formats mandatory (e.g. Premiere Pro, Figma, Next.js)?",
    suggestedOptions: ["Premiere Pro / After Effects", "Figma", "Next.js + TypeScript", "Not Applicable"],
  },
  {
    key: "revisionPolicy",
    label: "Revision Policy",
    weight: 5,
    priority: "important",
    question: "How many revision rounds are included in this budget?",
    suggestedOptions: ["2 rounds included", "3 rounds included", "Unlimited minor tweaks"],
  },
  {
    key: "acceptanceCriteria",
    label: "Acceptance Criteria",
    weight: 5,
    priority: "blocking",
    question: "What measurable criteria define final approval of the work?",
    suggestedOptions: ["Matches brand guidelines & zero build errors", "Approved 1080p export + source files", "Passes all test cases"],
  },
];

export function evaluateBriefCompleteness(brief: StructuredBriefV2): {
  completenessScore: number;
  readinessStatus: StructuredBriefV2["readinessStatus"];
  missingFields: string[];
  clarificationQuestions: ClarificationQuestion[];
} {
  let score = 0;
  const missingFields: string[] = [];
  const questions: ClarificationQuestion[] = [];
  const softwareNA = brief.softwareOrTools.status === "not_applicable";

  for (const item of FIELD_WEIGHTS) {
    const field = brief[item.key];
    let weight = item.weight;
    if (item.key === "deliverables" && softwareNA) {
      weight += 5;
    }
    if (item.key === "softwareOrTools" && softwareNA) {
      continue;
    }

    if (field.status === "confirmed" && field.value !== null) {
      score += weight;
    } else {
      missingFields.push(item.key);
      questions.push({
        id: `q_${item.key}`,
        field: item.key,
        priority: item.priority,
        question:
          field.status === "unclear" && field.unclearReason
            ? `${item.question} (${field.unclearReason})`
            : item.question,
        suggestedOptions: item.suggestedOptions,
      });
    }
  }

  // Sort blocking -> important -> nice_to_have
  const order = { blocking: 0, important: 1, nice_to_have: 2 };
  questions.sort((a, b) => order[a.priority] - order[b.priority]);

  const clamped = Math.min(100, Math.max(0, score));
  const readinessStatus: StructuredBriefV2["readinessStatus"] =
    clamped === 100
      ? "ready_to_publish"
      : questions.some((q) => q.priority === "blocking")
      ? "needs_clarification"
      : "incomplete_draft";

  return {
    completenessScore: clamped,
    readinessStatus,
    missingFields,
    clarificationQuestions: questions,
  };
}
