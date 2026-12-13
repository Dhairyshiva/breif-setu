import { generateStructuredObject } from '@/lib/ai/client';
import { evaluateBriefCompleteness } from './completeness';
import {
  buildRefinePrompt,
  buildStructurePrompt,
  PROJECT_STRUCTURING_SYSTEM_PROMPT,
} from './prompts';
import {
  ProjectBriefSchema,
  type ProjectBrief,
  type RefineBriefInput,
  type StructureBriefInput,
} from './schema';

/**
 * Agent 1: Extracts unstructured agency instructions into a grounded brief,
 * computes deterministic completeness_score, and generates prioritized clarification questions.
 */
export async function structureProjectBrief(
  input: StructureBriefInput
): Promise<ProjectBrief> {
  const rawBrief = await generateStructuredObject({
    schema: ProjectBriefSchema,
    system: PROJECT_STRUCTURING_SYSTEM_PROMPT,
    prompt: buildStructurePrompt(input),
    temperature: 0.1,
  });

  const hydrated: ProjectBrief = {
    ...rawBrief,
    meta: {
      ...rawBrief.meta,
      schema_version: '1.1.0',
      brief_id: input.brief_id ?? rawBrief.meta.brief_id ?? null,
      agency_id: input.agency_id ?? rawBrief.meta.agency_id ?? null,
      community_id: input.community_id ?? rawBrief.meta.community_id ?? null,
      raw_input_text: input.raw_input_text,
    },
  };

  return evaluateBriefCompleteness(hydrated);
}

/**
 * Agent 1 (Refinement): Merges agency clarification answers into the brief
 * and deterministically recalculates completeness_score and readiness_status.
 */
export async function refineProjectBrief(
  input: RefineBriefInput
): Promise<ProjectBrief> {
  const updatedBrief = await generateStructuredObject({
    schema: ProjectBriefSchema,
    system: PROJECT_STRUCTURING_SYSTEM_PROMPT,
    prompt: buildRefinePrompt(input),
    temperature: 0.1,
  });

  return evaluateBriefCompleteness({
    ...updatedBrief,
    meta: {
      ...updatedBrief.meta,
      brief_id: input.current_brief.meta.brief_id ?? updatedBrief.meta.brief_id ?? null,
      agency_id: input.current_brief.meta.agency_id ?? updatedBrief.meta.agency_id ?? null,
      community_id: input.current_brief.meta.community_id ?? updatedBrief.meta.community_id ?? null,
      raw_input_text: input.current_brief.meta.raw_input_text ?? updatedBrief.meta.raw_input_text ?? null,
    },
  });
}

export * from './schema';
export {
  calculateCompletenessScore,
  evaluateBriefCompleteness,
} from './completeness';