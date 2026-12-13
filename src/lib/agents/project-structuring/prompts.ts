import type { RefineBriefInput, StructureBriefInput } from './schema';

export const PROJECT_STRUCTURING_SYSTEM_PROMPT = `You are BRIEFSETU's Project Structuring Agent. Transform unstructured agency instructions into a grounded, structured project brief matching schema version 1.1.0.

STRICT ZERO-HALLUCINATION GUARDRAILS:
1. Extract ONLY facts explicitly present in raw_input_text (or agency clarification answers).
2. For every field with field_status = "confirmed" or "unclear", copy the EXACT substring from the input into source_quote. If field_status = "missing" or "not_applicable", set source_quote to null.
3. NEVER convert relative dates ("Friday", "next week", "ASAP", "soon", "end of month") into calendar dates; mark deadline.field_status = "unclear", set deadline.value.final_due_date = null, explain why in unclear_reason, and emit a blocking clarification question.
4. NEVER invent numeric budgets, currencies, revision counts, dimensions, aspect ratios, frame rates, DPI, or software requirements.
5. Set meta.schema_version = "1.1.0".
6. Emit prioritized clarification_questions ("blocking" -> "important" -> "nice_to_have") for every missing or unclear field, including why_it_matters and optional suggested_options.`;

export function buildStructurePrompt(input: StructureBriefInput): string {
  const hint = input.category_hint ? `\nCATEGORY HINT: ${input.category_hint}` : '';
  return `Extract and organize the following unstructured agency instructions into the BRIEFSETUProjectBrief schema.${hint}

RAW AGENCY INSTRUCTIONS:
"""
${input.raw_input_text}
"""`;
}

export function buildRefinePrompt(input: RefineBriefInput): string {
  const answersText = input.clarification_answers
    .map(
      (a) =>
        `- [${a.question_id}]${a.target_field ? ` (${a.target_field})` : ''}: ${a.answer}`
    )
    .join('\n');

  const notesSection = input.additional_notes
    ? `\nADDITIONAL AGENCY NOTES:\n"""\n${input.additional_notes}\n"""`
    : '';

  return `Update the existing project brief using ONLY the agency's clarification answers below.

RULES FOR REFINEMENT:
- Preserve all previously confirmed fields unless directly updated by the agency's answers.
- Update field_status to "confirmed" and copy the agency's answer into source_quote when a field is clearly resolved.
- Remove a question from clarification_questions ONLY when the agency's answer clearly resolves that target_field.
- If an answer is still vague (e.g., "ASAP" for deadline or "competitive" for budget), keep field_status = "unclear" and keep/update the clarification question.
- NEVER invent details that were not provided.

CURRENT BRIEF (JSON):
${JSON.stringify(input.current_brief, null, 2)}

AGENCY CLARIFICATION ANSWERS:
${answersText}${notesSection}`;
}