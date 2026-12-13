import { describe, expect, it } from 'vitest';
import {
  calculateCompletenessScore,
  evaluateBriefCompleteness,
} from '../completeness';
import type { ProjectBrief } from '../schema';

function makeCompleteBrief(overrides?: Partial<ProjectBrief>): ProjectBrief {
  return {
    meta: {
      schema_version: '1.1.0',
      brief_id: null,
      agency_id: null,
      community_id: null,
      category: 'video_editing',
      readiness_status: 'incomplete_draft',
      completeness_score: 0,
      raw_input_text: 'Sample complete brief',
    },
    project_title: {
      field_status: 'confirmed',
      source_quote: 'Launch Reel Edit',
      value: 'Launch Reel Edit',
    },
    objective: {
      field_status: 'confirmed',
      source_quote: 'Drive app installs among Gen-Z creators',
      value: {
        goal: 'Drive app installs',
        target_audience: 'Gen-Z creators',
        channels: ['Instagram Reels'],
      },
    },
    description: {
      field_status: 'confirmed',
      source_quote: 'Fast-paced 30s product launch reel',
      value: 'Fast-paced 30s product launch reel',
    },
    scope: {
      field_status: 'confirmed',
      source_quote: 'Edit 1 reel with captions and color grade',
      value: {
        in_scope: ['Video editing', 'Color grading', 'Burned-in captions'],
        out_of_scope: ['3D motion graphics'],
      },
    },
    deliverables: {
      field_status: 'confirmed',
      source_quote: '1x 30s MP4 reel',
      value: [{ name: 'Launch Reel', quantity: 1, format: 'MP4' }],
    },
    required_skills: {
      field_status: 'confirmed',
      source_quote: 'Premiere Pro short-form editing',
      value: {
        primary_track: 'video_editing',
        skill_tags: ['Premiere Pro', 'Short-form'],
        minimum_difficulty_level: 'agency_ready',
        require_verified_badge: true,
      },
    },
    assets: {
      field_status: 'confirmed',
      source_quote: 'Agency provides raw 4K clips; royalty-free music only',
      value: {
        client_provided: [{ name: 'Raw 4K clips', status: 'ready' }],
        freelancer_to_source: ['Royalty-free SFX'],
        licensing_responsibility: 'royalty_free_only',
      },
    },
    references: {
      field_status: 'confirmed',
      source_quote: 'https://example.com/ref',
      value: [{ type: 'url', title: 'Style Ref', url_or_ref: 'https://example.com/ref' }],
    },
    deadline: {
      field_status: 'confirmed',
      source_quote: 'Due 2026-12-30 IST',
      value: {
        final_due_date: '2026-12-30',
        timezone: 'IST',
        urgency: 'standard',
      },
    },
    budget: {
      field_status: 'confirmed',
      source_quote: '$500 USD fixed',
      value: {
        pricing_model: 'fixed',
        currency: 'USD',
        amount_min: 500,
        amount_max: 500,
      },
    },
    software_requirements: {
      field_status: 'confirmed',
      source_quote: 'Premiere Pro 2024 project file',
      value: {
        source_files_required: true,
        required_tools: ['Premiere Pro 2024'],
      },
    },
    technical_specifications: {
      field_status: 'confirmed',
      source_quote: '9:16 1080x1920 60fps',
      value: {
        aspect_ratios: ['9:16'],
        resolution: '1080x1920',
        frame_rate: '60fps',
      },
    },
    revision_policy: {
      field_status: 'confirmed',
      source_quote: '2 rounds included, extra hourly',
      value: {
        included_rounds: 2,
        out_of_scope_change_policy: 'hourly_add_on',
      },
    },
    acceptance_criteria: {
      field_status: 'confirmed',
      source_quote: 'Audio normalized and captions synced',
      value: ['Audio normalized to -14 LUFS', 'Captions synced'],
    },
    clarification_questions: [],
    ...overrides,
  };
}

describe('BRIEFSETU deterministic completeness_score & readiness_status', () => {
  it('computes 100 and marks ready_to_publish when all fields are confirmed', () => {
    const result = evaluateBriefCompleteness(makeCompleteBrief());
    expect(result.meta.completeness_score).toBe(100);
    expect(result.meta.readiness_status).toBe('ready_to_publish');
    expect(result.clarification_questions).toHaveLength(0);
  });

  it('deducts points, injects blocking questions, and sets needs_clarification when deadline/budget are unclear', () => {
    const brief = makeCompleteBrief({
      deadline: {
        field_status: 'unclear',
        source_quote: 'ASAP',
        unclear_reason: 'Relative timing without calendar date.',
        value: { final_due_date: null, timezone: null },
      },
      budget: {
        field_status: 'missing',
        source_quote: null,
        value: null,
      },
    });

    const score = calculateCompletenessScore(brief);
    expect(score).toBe(80); // 100 - 10 (deadline) - 10 (budget)

    const evaluated = evaluateBriefCompleteness(brief);
    expect(evaluated.meta.readiness_status).toBe('needs_clarification');
    expect(evaluated.clarification_questions.some((q) => q.target_field === 'deadline')).toBe(true);
    expect(evaluated.clarification_questions.some((q) => q.target_field === 'budget')).toBe(true);
  });
});