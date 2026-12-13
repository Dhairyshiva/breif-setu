import type { ClarificationQuestion, ProjectBrief } from './schema';

const CREATIVE_CATEGORIES = new Set([
  'video_editing',
  'graphic_design',
  'logo_design',
  'social_media_content',
  'multi_disciplinary',
]);

interface FallbackGapRule {
  question_id: string;
  target_field: string;
  priority: ClarificationQuestion['priority'];
  isIncomplete: (brief: ProjectBrief) => boolean;
  question: string;
  why_it_matters: string;
}

const FALLBACK_GAP_RULES: FallbackGapRule[] = [
  {
    question_id: 'GAP-01',
    target_field: 'deliverables',
    priority: 'blocking',
    isIncomplete: (b) =>
      b.deliverables.field_status !== 'confirmed' ||
      b.deliverables.value.length === 0 ||
      b.deliverables.value.some((d) => !d.name || d.quantity === null || d.quantity < 1 || !d.format),
    question: 'How many exact deliverables do you need, and in what final file formats?',
    why_it_matters: 'Prevents scope disputes over deliverable count and export formats.',
  },
  {
    question_id: 'GAP-02',
    target_field: 'deadline',
    priority: 'blocking',
    isIncomplete: (b) =>
      b.deadline.field_status !== 'confirmed' ||
      !b.deadline.value?.final_due_date ||
      !b.deadline.value?.timezone,
    question: 'What exact calendar date and timezone is the final delivery due?',
    why_it_matters: 'Relative timing like "ASAP" or "soon" causes missed delivery expectations.',
  },
  {
    question_id: 'GAP-03',
    target_field: 'budget',
    priority: 'blocking',
    isIncomplete: (b) =>
      b.budget.field_status !== 'confirmed' ||
      !b.budget.value ||
      b.budget.value.pricing_model === 'tbd' ||
      !b.budget.value.currency ||
      b.budget.value.amount_min === null,
    question: 'What is your approved budget range (or hourly rate) and currency for this scope?',
    why_it_matters: 'Ensures freelancers can evaluate feasibility before committing.',
  },
  {
    question_id: 'GAP-04',
    target_field: 'scope',
    priority: 'blocking',
    isIncomplete: (b) =>
      b.scope.field_status !== 'confirmed' ||
      !b.scope.value ||
      b.scope.value.in_scope.length === 0,
    question: 'Which specific tasks are included in this phase, and what should explicitly be excluded?',
    why_it_matters: 'Defines clear boundaries and prevents scope creep.',
  },
  {
    question_id: 'GAP-05',
    target_field: 'assets',
    priority: 'blocking',
    isIncomplete: (b) =>
      b.assets.field_status !== 'confirmed' ||
      !b.assets.value ||
      b.assets.value.licensing_responsibility === 'tbd' ||
      (b.assets.value.client_provided.length === 0 &&
        b.assets.value.freelancer_to_source.length === 0),
    question: 'Which raw assets (footage, logos, fonts, copy) will your agency provide, and who covers licensing?',
    why_it_matters: 'Clarifies asset handoff dependencies and stock/font licensing costs.',
  },
  {
    question_id: 'GAP-06',
    target_field: 'software_requirements',
    priority: 'important',
    isIncomplete: (b) =>
      b.software_requirements.field_status !== 'confirmed' &&
      b.software_requirements.field_status !== 'not_applicable',
    question: 'Do you require editable source files, and which specific software/version must be used?',
    why_it_matters: 'Avoids incompatible project file handoffs.',
  },
  {
    question_id: 'GAP-08',
    target_field: 'objective',
    priority: 'important',
    isIncomplete: (b) =>
      b.objective.field_status !== 'confirmed' ||
      !b.objective.value?.goal ||
      !b.objective.value?.target_audience,
    question: 'What is the main campaign goal and who is the target audience?',
    why_it_matters: 'Aligns creative and technical decisions with business outcomes.',
  },
  {
    question_id: 'GAP-09',
    target_field: 'description',
    priority: 'important',
    isIncomplete: (b) =>
      b.description.field_status !== 'confirmed' || !b.description.value?.trim(),
    question: 'Can you share 2-3 sentences describing the brand, product, and tone for this project?',
    why_it_matters: 'Gives the freelancer essential context beyond a one-line prompt.',
  },
  {
    question_id: 'GAP-10',
    target_field: 'revision_policy',
    priority: 'important',
    isIncomplete: (b) =>
      b.revision_policy.field_status !== 'confirmed' ||
      !b.revision_policy.value ||
      b.revision_policy.value.included_rounds === null ||
      b.revision_policy.value.out_of_scope_change_policy === 'tbd',
    question: 'How many rounds of revisions are included in this budget, and how are extra rounds billed?',
    why_it_matters: 'Protects both agency and freelancer from unlimited unpaid iterations.',
  },
  {
    question_id: 'GAP-11',
    target_field: 'acceptance_criteria',
    priority: 'important',
    isIncomplete: (b) =>
      b.acceptance_criteria.field_status !== 'confirmed' ||
      b.acceptance_criteria.value.length === 0,
    question: 'What specific conditions must the final files meet for your team to approve and sign off?',
    why_it_matters: 'Replaces subjective feedback with objective sign-off criteria.',
  },
];

const PRIORITY_RANK: Record<ClarificationQuestion['priority'], number> = {
  blocking: 0,
  important: 1,
  nice_to_have: 2,
};

function isValidIsoDate(value: string | null | undefined): boolean {
  if (!value) return false;
  return /^\d{4}-\d{2}-\d{2}/.test(value.trim()) && !Number.isNaN(Date.parse(value));
}

/**
 * Computes the deterministic 0-100 `completeness_score` per developer-handoff.md Section 2.1.
 */
export function calculateCompletenessScore(brief: ProjectBrief): number {
  let score = 0;

  if (
    brief.project_title.field_status === 'confirmed' &&
    brief.project_title.value &&
    brief.project_title.value.trim().length >= 3 &&
    brief.project_title.value.trim().length <= 140
  ) {
    score += 5;
  }

  if (
    brief.objective.field_status === 'confirmed' &&
    brief.objective.value?.goal?.trim() &&
    brief.objective.value?.target_audience?.trim()
  ) {
    score += 8;
  }

  if (brief.description.field_status === 'confirmed' && brief.description.value?.trim()) {
    score += 7;
  }

  if (
    brief.scope.field_status === 'confirmed' &&
    brief.scope.value &&
    brief.scope.value.in_scope.length >= 1
  ) {
    score += 10;
  }

  const softwareIsNA = brief.software_requirements.field_status === 'not_applicable';
  if (
    brief.deliverables.field_status === 'confirmed' &&
    brief.deliverables.value.length >= 1 &&
    brief.deliverables.value.every(
      (d) => Boolean(d.name?.trim()) && d.quantity !== null && d.quantity >= 1 && Boolean(d.format?.trim())
    )
  ) {
    score += softwareIsNA ? 19 : 14;
  }

  if (
    brief.required_skills.field_status === 'confirmed' &&
    brief.required_skills.value &&
    brief.required_skills.value.skill_tags.length >= 1
  ) {
    score += 6;
  }

  if (
    brief.assets.field_status === 'confirmed' &&
    brief.assets.value &&
    brief.assets.value.licensing_responsibility !== 'tbd' &&
    (brief.assets.value.client_provided.length >= 1 ||
      brief.assets.value.freelancer_to_source.length >= 1)
  ) {
    score += 9;
  }

  if (
    brief.deadline.field_status === 'confirmed' &&
    brief.deadline.value &&
    isValidIsoDate(brief.deadline.value.final_due_date) &&
    Boolean(brief.deadline.value.timezone?.trim())
  ) {
    score += 10;
  }

  if (
    brief.budget.field_status === 'confirmed' &&
    brief.budget.value &&
    brief.budget.value.pricing_model !== 'tbd' &&
    Boolean(brief.budget.value.currency?.trim()) &&
    brief.budget.value.amount_min !== null
  ) {
    score += 10;
  }

  if (!softwareIsNA && brief.software_requirements.field_status === 'confirmed') {
    score += 5;
  }

  const isCreativeTrack = CREATIVE_CATEGORIES.has(brief.meta.category);
  if (
    (isCreativeTrack && brief.technical_specifications.field_status === 'confirmed') ||
    (!isCreativeTrack && brief.technical_specifications.field_status === 'not_applicable')
  ) {
    score += 6;
  }

  if (
    brief.revision_policy.field_status === 'confirmed' &&
    brief.revision_policy.value &&
    brief.revision_policy.value.included_rounds !== null &&
    brief.revision_policy.value.out_of_scope_change_policy !== 'tbd'
  ) {
    score += 5;
  }

  if (
    brief.acceptance_criteria.field_status === 'confirmed' &&
    brief.acceptance_criteria.value.length >= 1
  ) {
    score += 5;
  }

  return Math.min(100, Math.max(0, score));
}

/**
 * Deterministically evaluates completeness, injects missing checklist questions,
 * sorts questions (blocking -> important -> nice_to_have), and sets readiness_status.
 */
export function evaluateBriefCompleteness(brief: ProjectBrief): ProjectBrief {
  const questionsByField = new Map<string, ClarificationQuestion>();
  for (const q of brief.clarification_questions) {
    if (!questionsByField.has(q.target_field)) {
      questionsByField.set(q.target_field, q);
    }
  }

  for (const rule of FALLBACK_GAP_RULES) {
    if (rule.isIncomplete(brief) && !questionsByField.has(rule.target_field)) {
      questionsByField.set(rule.target_field, {
        question_id: rule.question_id,
        priority: rule.priority,
        target_field: rule.target_field,
        question: rule.question,
        why_it_matters: rule.why_it_matters,
      });
    }
  }

  const clarification_questions = Array.from(questionsByField.values()).sort(
    (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
  );

  const completeness_score = calculateCompletenessScore(brief);
  const hasBlocking = clarification_questions.some((q) => q.priority === 'blocking');

  let readiness_status = brief.meta.readiness_status;
  if (readiness_status !== 'locked') {
    if (completeness_score === 100 && !hasBlocking) {
      readiness_status = 'ready_to_publish';
    } else if (clarification_questions.length > 0) {
      readiness_status = 'needs_clarification';
    } else {
      readiness_status = 'incomplete_draft';
    }
  }

  return {
    ...brief,
    meta: {
      ...brief.meta,
      schema_version: '1.1.0',
      completeness_score,
      readiness_status,
    },
    clarification_questions,
  };
}