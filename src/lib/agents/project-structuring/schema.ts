import { z } from 'zod';

export const FieldStatusSchema = z.enum([
  'confirmed',
  'unclear',
  'missing',
  'not_applicable',
]);

export const BriefCategorySchema = z.enum([
  'video_editing',
  'graphic_design',
  'logo_design',
  'social_media_content',
  'multi_disciplinary',
  'other',
]);

export const ReadinessStatusSchema = z.enum([
  'incomplete_draft',
  'needs_clarification',
  'ready_to_publish',
  'locked',
]);

function groundedField<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.object({
    field_status: FieldStatusSchema,
    source_quote: z.string().nullable(),
    unclear_reason: z.string().nullable().optional(),
    value: valueSchema,
  });
}

export const ProjectBriefMetaSchema = z.object({
  schema_version: z.literal('1.1.0').default('1.1.0'),
  brief_id: z.string().nullable().optional(),
  agency_id: z.string().nullable().optional(),
  community_id: z.string().nullable().optional(),
  category: BriefCategorySchema,
  readiness_status: ReadinessStatusSchema,
  completeness_score: z.number().int().min(0).max(100),
  raw_input_text: z.string().nullable().optional(),
});

export const ObjectiveValueSchema = z.object({
  goal: z.string().nullable(),
  target_audience: z.string().nullable(),
  channels: z.array(z.string()).optional(),
});

export const ScopeValueSchema = z.object({
  in_scope: z.array(z.string()),
  out_of_scope: z.array(z.string()).optional(),
  assumptions: z.array(z.string()).optional(),
});

export const DeliverableItemSchema = z.object({
  name: z.string(),
  quantity: z.number().int().min(1).nullable(),
  format: z.string().nullable(),
  duration_or_size: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export const RequiredSkillsValueSchema = z.object({
  primary_track: z.enum([
    'video_editing',
    'graphic_design',
    'logo_design',
    'social_media_content',
    'other',
  ]),
  skill_tags: z.array(z.string()),
  minimum_difficulty_level: z.enum([
    'beginner',
    'intermediate',
    'agency_ready',
    'senior',
  ]),
  require_verified_badge: z.boolean(),
  minimum_assessment_score: z.number().int().min(0).max(100).nullable().optional(),
});

export const AssetsValueSchema = z.object({
  client_provided: z.array(
    z.object({
      name: z.string(),
      status: z.enum(['ready', 'pending_from_client', 'needed']),
      availability_date: z.string().nullable().optional(),
    })
  ),
  freelancer_to_source: z.array(z.string()),
  licensing_responsibility: z.enum([
    'agency_pays',
    'included_in_budget',
    'royalty_free_only',
    'tbd',
  ]),
});

export const ReferenceItemSchema = z.object({
  type: z.enum(['url', 'file', 'style_note', 'competitor_example']),
  title: z.string(),
  url_or_ref: z.string().nullable().optional(),
  note: z.string().nullable().optional(),
});

export const DeadlineValueSchema = z.object({
  final_due_date: z.string().nullable(),
  timezone: z.string().nullable(),
  urgency: z.enum(['standard', 'rush', 'flexible']).optional(),
  milestones: z
    .array(
      z.object({
        title: z.string(),
        due_date: z.string(),
        deliverable_refs: z.array(z.string()).optional(),
      })
    )
    .optional(),
});

export const BudgetValueSchema = z.object({
  pricing_model: z.enum([
    'fixed',
    'hourly',
    'per_deliverable',
    'retainer',
    'tbd',
  ]),
  currency: z.string().nullable(),
  amount_min: z.number().nonnegative().nullable(),
  amount_max: z.number().nonnegative().nullable().optional(),
  payment_schedule: z
    .enum(['50_50', 'milestone_based', '100_on_completion', 'upfront_escrow', 'tbd'])
    .optional(),
});

export const SoftwareRequirementsValueSchema = z.object({
  source_files_required: z.boolean().nullable(),
  required_tools: z.array(z.string()),
  version_or_plugin_notes: z.string().nullable().optional(),
  handoff_format: z.string().nullable().optional(),
});

export const TechnicalSpecsValueSchema = z.object({
  aspect_ratios: z.array(z.string()).optional(),
  dimensions: z.string().nullable().optional(),
  resolution: z.string().nullable().optional(),
  frame_rate: z.string().nullable().optional(),
  color_mode: z.string().nullable().optional(),
  dpi: z.number().int().nullable().optional(),
  file_formats: z.array(z.string()).optional(),
  captions_or_copy_required: z.boolean().nullable().optional(),
  brand_constraints: z
    .object({
      primary_colors: z.array(z.string()).optional(),
      fonts: z.array(z.string()).optional(),
      tone_of_voice: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
});

export const RevisionPolicyValueSchema = z.object({
  included_rounds: z.number().int().min(0).nullable(),
  feedback_turnaround_hours: z.number().int().min(1).nullable().optional(),
  out_of_scope_change_policy: z.enum([
    'hourly_add_on',
    'fixed_per_round',
    'new_change_order',
    'tbd',
  ]),
});

export const CommunicationRequirementsValueSchema = z.object({
  primary_channel: z
    .enum(['briefsetu_chat', 'slack', 'email', 'whatsapp', 'video_call', 'tbd'])
    .optional(),
  point_of_contact_role: z.string().nullable().optional(),
  check_in_cadence: z
    .enum(['async_only', 'milestone_updates', 'weekly_sync', 'tbd'])
    .optional(),
  expected_response_sla_hours: z.number().int().min(1).nullable().optional(),
});

export const ClarificationQuestionSchema = z.object({
  question_id: z.string().min(1),
  priority: z.enum(['blocking', 'important', 'nice_to_have']),
  target_field: z.string().min(1),
  question: z.string().min(1),
  why_it_matters: z.string().min(1),
  suggested_options: z.array(z.string()).optional(),
});

export const ProjectBriefSchema = z.object({
  meta: ProjectBriefMetaSchema,
  project_title: groundedField(z.string().nullable()),
  objective: groundedField(ObjectiveValueSchema.nullable()),
  description: groundedField(z.string().nullable()),
  scope: groundedField(ScopeValueSchema.nullable()),
  deliverables: groundedField(z.array(DeliverableItemSchema)),
  required_skills: groundedField(RequiredSkillsValueSchema.nullable()),
  assets: groundedField(AssetsValueSchema.nullable()),
  references: groundedField(z.array(ReferenceItemSchema)),
  deadline: groundedField(DeadlineValueSchema.nullable()),
  budget: groundedField(BudgetValueSchema.nullable()),
  software_requirements: groundedField(SoftwareRequirementsValueSchema.nullable()),
  technical_specifications: groundedField(TechnicalSpecsValueSchema.nullable()),
  revision_policy: groundedField(RevisionPolicyValueSchema.nullable()),
  acceptance_criteria: groundedField(z.array(z.string())),
  communication_requirements: groundedField(
    CommunicationRequirementsValueSchema.nullable()
  ).optional(),
  clarification_questions: z.array(ClarificationQuestionSchema),
});

export type ProjectBrief = z.infer<typeof ProjectBriefSchema>;
export type ClarificationQuestion = z.infer<typeof ClarificationQuestionSchema>;

export const StructureBriefInputSchema = z.object({
  raw_input_text: z
    .string()
    .trim()
    .min(10, 'Please provide at least 10 characters of project instructions.')
    .max(20000, 'Instructions exceed maximum length of 20,000 characters.'),
  category_hint: BriefCategorySchema.optional(),
  brief_id: z.string().optional(),
  agency_id: z.string().optional(),
  community_id: z.string().optional(),
});

export type StructureBriefInput = z.infer<typeof StructureBriefInputSchema>;

export const ClarificationAnswerSchema = z.object({
  question_id: z.string().min(1),
  target_field: z.string().optional(),
  answer: z.string().trim().min(1, 'Answer cannot be empty.'),
});

export const RefineBriefInputSchema = z.object({
  current_brief: ProjectBriefSchema,
  clarification_answers: z
    .array(ClarificationAnswerSchema)
    .min(1, 'At least one clarification answer is required.'),
  additional_notes: z.string().trim().max(5000).optional(),
});

export type RefineBriefInput = z.infer<typeof RefineBriefInputSchema>;