# BRIEFSETU — Consolidated Implementation Plan

## Phase 1: Audit (Current)
- Audit existing repository, database schema, and API routes.
- Inspect Google Drive `BRIEF SETU` materials once accessible.
- Maintain `docs/PROJECT_UNDERSTANDING.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/FEATURE_TRACKER.md`, `docs/INTEGRATION_STATUS.md`.

## Phase 2: Foundation
- Install Tailwind CSS v4 (or v3) + `lucide-react` and establish a clean, cohesive design system (typography, color tokens, reusable Button/Card/Input/Badge/Modal primitives).
- Extend DB schema & RLS for:
  - `community_memberships.status` (`pending` | `approved` | `rejected`) for agency approval workflow.
  - Expanded `project_briefs.structured_data` (15-field brief + `missingFields` + `clarificationQuestions` + `clarificationAnswers`).
  - `assessments.rubric` and `assessment_results.reviewer_status` (`pending_review` | `approved` | `rejected`) + `reviewer_notes`.
- Configure server-side AI client (`@google/genai` or `GEMINI_API_KEY` with graceful fallback and clear configuration message if key is absent).

## Phase 3: Core Product UI & Dashboards
- **Public Website**: Landing page (hero, problem/solution, how it works, agency & freelancer value props, CTA, responsive nav, footer), `/login`, `/register` (with role selector).
- **Freelancer Dashboard (`/dashboard/freelancer`)**: Profile & portfolio editor, agency & community discovery, community join requests, assessments runner, results & feedback viewer, assigned projects, structured brief viewer, Kanban/list task tracker, project/community messages.
- **Agency Dashboard (`/dashboard/agency`)**: Agency profile editor, community management & membership approvals, assessment builder & submission reviewer, project creation, AI Project Structuring Agent + clarification Q&A + brief editor/approver, freelancer assignment, task & progress tracking.

## Phase 4: AI Integration
- **AI Project Structuring Agent (`/api/ai/briefs/parse` & `/api/ai/briefs/clarify`)**: Extracts known fields, marks missing fields explicitly (never inventing budgets/deadlines/deliverables), generates targeted clarification questions, updates draft from answers, and publishes only on agency approval.
- **AI Skill Assessment Agent (`/api/ai/assessments/generate` & `/api/ai/assessments/evaluate`)**: Generates rubric-aligned questions/tasks and separates deterministic rubric scores from AI-generated constructive feedback.

## Phase 5 & 6: Integration & QA
- Wire every UI action to real Supabase-backed APIs.
- Enforce role-based route protection (`/dashboard/freelancer` vs `/dashboard/agency`).
- Run `tsc --noEmit`, `next build`, and end-to-end API/UI verification, documenting results in `docs/TESTING_REPORT.md`.
