# BRIEFSETU — Documentation Hub

> **Single Source of Truth** for BRIEFSETU's Product Research, Schemas, Skill Assessment Database, AI Test Cases, Business Model, and Developer Handoffs.

---

## Repository Structure (`docs/`)

| Directory | File | Purpose | Primary Consumers |
| :--- | :--- | :--- | :--- |
| `docs/product/` | [project-brief-schema.md](./product/project-brief-schema.md) | Standard 15-field BRIEFSETU project brief spec (Mandatory / Conditional / Optional + grounding rules) | Backend, AI, Frontend |
| `docs/product/` | [project-brief.schema.json](./product/project-brief.schema.json) | Machine-readable JSON Schema (Draft 2020-12) for brief extraction & API validation | Backend, AI |
| `docs/product/` | [missing-info-checklist.md](./product/missing-info-checklist.md) | 13 universal gap triggers (`GAP-01`–`GAP-13`) + track-specific checks | AI, Frontend |
| `docs/product/` | [skill-assessment-rubrics.md](./product/skill-assessment-rubrics.md) | Detailed practical briefs, rubrics, passing thresholds & feedback format across 4 creative tracks | AI, Frontend, Backend |
| `docs/product/` | [skill-assessment-database.json](./product/skill-assessment-database.json) | 12 seeded assessments (4 tracks × 3 difficulty levels: Beginner / Intermediate / Senior) | Backend, AI, Frontend |
| `docs/product/` | [skill-assessment-rubric.schema.json](./product/skill-assessment-rubric.schema.json) | Machine-readable JSON Schema for grading & scorecard outputs | Backend, AI |
| `docs/product/` | [developer-handoff.md](./product/developer-handoff.md) | Zero-ambiguity implementation specs: completeness score formula, API contracts, AI guardrails, UI flows | Backend, AI, Frontend |
| `docs/test-cases/` | [ai-test-cases.md](./test-cases/ai-test-cases.md) | 5 realistic messy agency brief test cases (Raw Input -> Extracted -> Missing -> Qs -> JSON -> Approved Brief) | AI, QA, Demo |
| `docs/test-cases/` | [ai-test-cases.json](./test-cases/ai-test-cases.json) | Machine-readable eval suite with `must_not_hallucinate` assertions | AI, QA |
| `docs/research/` | [competitor-analysis.md](./research/competitor-analysis.md) | Market & competitor teardown: LinkedIn, Upwork, Fiverr, Contra vs. BRIEFSETU | Product, Frontend, Pitch |
| `docs/research/` | [user-requirements.md](./research/user-requirements.md) | Freelancer/agency pain points, personas, trust requirements & frontend user journeys | Frontend, Product |
| `docs/research/` | [prioritized-research-plan.md](./research/prioritized-research-plan.md) | Time-boxed hackathon research & execution plan | Whole Team |
| `docs/business-model/` | [business-model.md](./business-model/business-model.md) | Agency SaaS tiers, community charges, 3%–8% escrow commissions, premium features & unit economics | Product, Pitch |
