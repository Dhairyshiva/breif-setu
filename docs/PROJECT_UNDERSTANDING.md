# BRIEFSETU — Project Understanding

## 1. Audited Sources
- **Existing Repo (`feat/backend-mvp`)**: Next.js 15 App Router, TypeScript (`strict`), Supabase `BuildDocDX` (`gjmwbgacgsabmonxgoqs`), 12 PostgreSQL tables with RLS & triggers, 3 Storage buckets, 22 backend API routes, Zod validation.
- **Google Drive Research (`briefsetu rese/docs/product/`)**:
  - `developer-handoff.md`: Exact deterministic `completeness_score` formula (0–100), publish gate (`100` required), assessment pass/fail calculation (`overall_score >= passing_threshold && !critical_floor_failed`), and UI/UX split-view specs.
  - `project-brief.schema.json`: Full 15-field structured brief JSON schema with `source_quote`, `field_status` (`confirmed` | `unclear` | `missing` | `not_applicable`), and `clarification_questions`.
  - `skill-assessment-rubric.schema.json` & `skill-assessment-database.json`: Seeded assessment tracks (`Video Editing`, `Graphic Design`, `Logo Design`, `Social Media Content`) and rubrics.
- **Google Drive AI Layer (`Brief_Setu/src/` & `brief-setu-shared/`)**:
  - Vercel AI SDK (`ai`, `@ai-sdk/google`, `@ai-sdk/anthropic`) architecture with:
    - **Agent 1 (Project Structuring)**: `POST /api/ai/brief/structure` and `POST /api/ai/brief/refine` — zero-hallucination extraction, deterministic completeness scoring, clarification Q&A.
    - **Agent 2 (Skill Assessment)**: `POST /api/ai/assessment/generate` and `POST /api/ai/assessment/evaluate` — rubric-aligned question generation, deterministic scoring separated from qualitative feedback, human-review dispute flagging.
- **Google Drive UI/UX (`ui and ux/`)**: Next.js starter template only (`package.json`, `README.md`, `AGENTS.md`); no UI components were authored yet.

## 2. Core Product Architecture
- **Two Roles, One App**: `Freelancer` and `Agency` sharing Supabase Auth, PostgreSQL, and Storage with strict role-based access control.
- **Conflict Resolution**:
  - `developer-handoff.md` uses `/api/briefs/parse` while AI layer uses `/api/ai/brief/structure` + `/api/ai/brief/refine`. **Decision**: Support both cleanly — implement the AI Structuring & Refinement engine under `src/lib/agents/` and expose `/api/ai/brief/structure`, `/api/ai/brief/refine`, `/api/ai/assessment/generate`, `/api/ai/assessment/evaluate`, plus persist via `/api/projects/[id]/brief` and `/api/projects/[id]/brief/approve`.
