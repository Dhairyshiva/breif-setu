# BRIEFSETU — Developer Handoff & Implementation Guide

**Purpose**: Give Backend, Frontend, and AI Developers one unambiguous implementation spec so everyone builds against identical contracts without guessing.

---

## 1. Handoff Map by Role

| Role | Primary Docs to Implement | Key Responsibilities |
| :--- | :--- | :--- |
| **Backend Developer** | [project-brief.schema.json](./project-brief.schema.json), [project-brief-schema.md](./project-brief-schema.md), [skill-assessment-database.json](./skill-assessment-database.json) | Brief CRUD & state machine (`incomplete_draft` -> `needs_clarification` -> `ready_to_publish` -> `locked`), deterministic `completeness_score` calculator, assessment seed DB, submission scoring persistence, community gating by verified badge |
| **AI Developer** | [project-brief.schema.json](./project-brief.schema.json), [missing-info-checklist.md](./missing-info-checklist.md), [ai-test-cases.json](../test-cases/ai-test-cases.json), [skill-assessment-rubric.schema.json](./skill-assessment-rubric.schema.json) | Messy-text -> structured brief extractor (strict zero-hallucination prompt), clarification question generator, diagnostic/rubric grading helper |
| **Frontend Developer** | [project-brief-schema.md](./project-brief-schema.md), [skill-assessment-rubrics.md](./skill-assessment-rubrics.md), [user-requirements.md](../research/user-requirements.md), [competitor-analysis.md](../research/competitor-analysis.md) | Raw message paste input, Brief Readiness Meter + Confirmed/Unclear/Missing editor, Clarification Q&A drawer, Assessment Track/Level selector, Submission form, Scorecard & Gap Feedback UI |

---

## 2. Backend Implementation Specs (Zero Ambiguity)

### 2.1 Deterministic `completeness_score` Formula (Do Not Delegate to LLM)
Compute `completeness_score` (0–100) server-side on every `POST /briefs/parse` and `PATCH /briefs/:id`:

| Field | Weight | Condition to Award Points (`field_status == "confirmed"`) |
| :--- | :---: | :--- |
| `project_title` | 5 | Non-empty string (3–140 chars) |
| `objective` | 8 | `goal` and `target_audience` non-empty |
| `description` | 7 | Non-empty string |
| `scope` | 10 | `in_scope.length >= 1` |
| `deliverables` | 14 (+5 if `software_requirements` N/A) | `value.length >= 1` and every item has non-null `name`, `quantity >= 1`, `format` |
| `required_skills` | 6 | `primary_track` + `skill_tags.length >= 1` + `minimum_difficulty_level` |
| `assets` | 9 | `licensing_responsibility != "tbd"` and (`client_provided.length >= 1` or `freelancer_to_source.length >= 1`) |
| `deadline` | 10 | `final_due_date` (valid ISO date) and `timezone` non-null |
| `budget` | 10 | `pricing_model != "tbd"`, `currency` non-null, `amount_min != null` |
| `software_requirements` | 5 (Conditional) | `field_status == "confirmed"` (if `field_status == "not_applicable"`, award 0 and add +5 to `deliverables`) |
| `technical_specifications` | 6 (Conditional) | `field_status == "confirmed"` for creative/production tracks |
| `revision_policy` | 5 | `included_rounds != null` and `out_of_scope_change_policy != "tbd"` |
| `acceptance_criteria` | 5 | `value.length >= 1` |

- **Publish Gate**: Reject `POST /briefs/:id/publish` with HTTP `422` unless `completeness_score == 100` (all mandatory + applicable conditional fields `confirmed`).

### 2.2 Assessment Pass/Fail Calculation (Server-Side)
When saving a graded submission (`skill-assessment-rubric.schema.json`):
1. `overall_score = sum(d.awarded_points for d in dimension_scores)`
2. `critical_floor_failed = any(d.is_critical and d.awarded_points < d.critical_floor_points for d in dimension_scores)`
3. `passed = (overall_score >= assessment.passing_threshold) and (not critical_floor_failed)`
4. Grant badge & unlock matching community tier iff `passed == true`.

### 2.3 Core API Endpoints (Recommended MVP Contract)
- `POST /api/briefs/parse` — Input: `{ raw_input_text, category_hint? }` -> Calls AI service -> Validates JSON against `project-brief.schema.json` -> Computes `completeness_score` -> Returns brief + `clarification_questions`.
- `PATCH /api/briefs/:id` — Updates fields (from agency edits or clarification answers) -> Recomputes `completeness_score` and `readiness_status`.
- `POST /api/briefs/:id/publish` — Enforces `completeness_score == 100` -> Publishes to verified talent / selected community.
- `GET /api/assessments?track=&difficulty_level=` — Serves seeded tasks from `skill-assessment-database.json`.
- `POST /api/assessments/:id/submit` — Accepts deliverable links/files + diagnostic answers -> Invokes AI/reviewer grader -> Validates output against `skill-assessment-rubric.schema.json` -> Persists score & badge.

---

## 3. AI Developer Implementation Specs

### 3.1 Brief Extraction Prompt Rules
1. Enforce **Structured Outputs / JSON Schema mode** using `project-brief.schema.json`.
2. System Prompt Guardrails:
   - *"Extract ONLY facts explicitly present in `raw_input_text`."*
   - *"For every non-missing field, copy the exact substring into `source_quote`."*
   - *"Never convert relative dates ('Friday', 'next week', 'ASAP') into calendar dates; mark `field_status: 'unclear'` and set `final_due_date: null`."*
   - *"Never invent numeric budgets, revision counts, dimensions, or software requirements."*
   - *"Consult `missing-info-checklist.md` rules (`GAP-01`..`GAP-13` + track checks) to emit prioritized `clarification_questions` (`blocking` -> `important` -> `nice_to_have`)."*
3. **Eval Gate**: Run all 5 inputs in `docs/test-cases/ai-test-cases.json` against your extraction pipeline; assert **0** items from `must_not_hallucinate` appear in the structured output!

### 3.2 Assessment Grading Helper Rules
- Accept submission metadata + diagnostic written answers + rubric from `skill-assessment-database.json`.
- Score each dimension strictly within `[0, max_points]`, cite concrete `evidence_note` observations, and populate `feedback.strengths`, `feedback.gaps` (`issue` + `how_to_fix`), and `feedback.actionable_next_steps`.
- Note for Hackathon MVP: For visual/video file uploads where full media inspection isn't automated end-to-end, combine automated inspection of **diagnostic written answers + export metadata (resolution, codec, duration, SVG path/font checks)** with human/mentor rubric sliders in the reviewer UI.

---

## 4. Frontend Developer Implementation Specs

1. **Brief Builder Screen**:
   - **Step 1**: Raw text paste area + 1-click "Load Sample Messy Brief" buttons (seed with `TC-01` through `TC-05` from `ai-test-cases.json` for instant live demo!).
   - **Step 2**: Split View — Left: **Readiness Score Ring (0–100%)** + grouped brief sections (`Confirmed` green pill + hover `source_quote`, `Unclear` amber pill + `unclear_reason`, `Missing` red pill). Right: **Clarification Questions** sorted `blocking` first, with `suggested_options` quick-select chips that update the left form in real time!
   - **Step 3**: **Publish Brief** button stays disabled (with tooltip showing remaining missing mandatory fields) until `completeness_score == 100`.
2. **Skill Assessment & Community Screen**:
   - Track tabs (`Video Editing`, `Graphic Design`, `Logo Design`, `Social Media Content`) + Difficulty pills (`Beginner 70+`, `Intermediate / Agency-Ready 75+`, `Senior 85+`).
   - Clear **Expected Output Checklist** + **Rubric Preview** *before* the freelancer starts (solves expectation opacity!).
   - **Scorecard Result Page**: Visual dimension bars showing critical floor markers, Pass/Developing badge, Strengths, and concrete "How to Fix" gap cards.
