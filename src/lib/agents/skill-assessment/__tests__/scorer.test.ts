import { describe, expect, it } from 'vitest';
import { computeRubricEvaluation, scoreObjectiveQuestions } from '../scorer';
import type { AssessmentDefinition, RubricDimension } from '../schema';

const dimensions: RubricDimension[] = [
  {
    dimension_id: 'dim_cut',
    dimension_name: 'Pacing & Cuts',
    max_points: 50,
    is_critical: true,
    critical_floor_points: 35,
    description: 'Clean cuts and pacing.',
  },
  {
    dimension_id: 'dim_audio',
    dimension_name: 'Audio & Captions',
    max_points: 50,
    is_critical: false,
    critical_floor_points: 0,
    description: 'Balanced levels and accurate captions.',
  },
];

const assessment: AssessmentDefinition = {
  assessment_id: 'ASSESS-VE-MID-01',
  title: 'Short-Form Video Editing',
  summary: 'Evaluates pacing, audio, and export specs.',
  track: 'video_editing',
  skill_level: 'intermediate',
  passing_threshold: 75,
  questions: [
    {
      id: 'q1',
      skill: 'Export Specs',
      type: 'mcq',
      difficulty: 'beginner',
      prompt: 'Which aspect ratio is standard for Instagram Reels?',
      options: ['16:9', '9:16', '4:3', '21:9'],
      expected_answer: '9:16',
      evaluation_criteria: ['Knows vertical export ratio'],
      max_points: 10,
    },
    {
      id: 'q2',
      skill: 'Editing',
      type: 'practical_task',
      difficulty: 'intermediate',
      prompt: 'Submit a 30s edited reel.',
      evaluation_criteria: ['Pacing', 'Audio mix'],
      max_points: 90,
    },
  ],
};

describe('BRIEFSETU deterministic assessment scoring & critical floor', () => {
  it('scores objective MCQs deterministically', () => {
    const summary = scoreObjectiveQuestions(assessment, [
      { question_id: 'q1', response: 'b' },
      { question_id: 'q2', response: 'https://example.com/reel.mp4' },
    ]);
    expect(summary.earned).toBe(10);
    expect(summary.max).toBe(10);
    expect(summary.percentage).toBe(100);
  });

  it('fails submission if critical_floor_failed even when overall_score >= passing_threshold', () => {
    const result = computeRubricEvaluation({
      rubric_dimensions: dimensions,
      ai_assessments: [
        {
          dimension_id: 'dim_cut',
          awarded_points: 30, // Below critical floor 35!
          band: 'developing',
          evidence_note: 'Jump cuts were rough.',
        },
        {
          dimension_id: 'dim_audio',
          awarded_points: 50,
          band: 'exceptional',
          evidence_note: 'Audio mix was clean.',
        },
      ],
      passing_threshold: 75,
      skill_level: 'intermediate',
      track: 'video_editing',
      disputed: false,
      borderline_or_unclear: false,
    });

    expect(result.overall_score).toBe(80);
    expect(result.critical_floor_failed).toBe(true);
    expect(result.passed).toBe(false);
    expect(result.badge_awarded).toBeNull();
  });

  it('awards verified badge when overall_score >= threshold and critical floor passes, and flags disputes', () => {
    const result = computeRubricEvaluation({
      rubric_dimensions: dimensions,
      ai_assessments: [
        {
          dimension_id: 'dim_cut',
          awarded_points: 42,
          band: 'agency_ready',
          evidence_note: 'Tight pacing.',
        },
        {
          dimension_id: 'dim_audio',
          awarded_points: 44,
          band: 'agency_ready',
          evidence_note: 'Clear captions.',
        },
      ],
      passing_threshold: 75,
      skill_level: 'intermediate',
      track: 'video_editing',
      disputed: true,
      borderline_or_unclear: false,
    });

    expect(result.overall_score).toBe(86);
    expect(result.critical_floor_failed).toBe(false);
    expect(result.passed).toBe(true);
    expect(result.result_tier).toBe('agency_ready_verified');
    expect(result.badge_awarded).toBe('video_editing_agency_ready_verified');
    expect(result.requires_human_review).toBe(true);
    expect(result.dispute_status).toBe('pending_human_review');
  });
});