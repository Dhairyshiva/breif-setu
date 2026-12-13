# Prioritized Hackathon Research & Delivery Plan

**Role**: Product Researcher & Business Analyst  
**Core Rule**: Do not block engineering. Unblock Backend, AI, and Frontend first with implementation-ready schemas and rubrics, then run lean market/user validation and business/pitch deliverables in parallel with the build.

---

## Priority Tiers & Time-Boxed Execution

### P0 — Engineering Unblockers (Deliver Immediately)
Goal: Give Backend, AI, and Frontend developers frozen contracts so implementation starts right away.

| Deliverable | Target File | Consumers | Status |
| :--- | :--- | :--- | :--- |
| Standard Project Brief Schema (Spec + JSON Schema) | `docs/product/project-brief-schema.md`, `docs/product/project-brief.schema.json` | Backend, AI, Frontend | **Delivering Now** |
| Missing Information Detection Checklist | `docs/product/missing-info-checklist.md` | AI, Frontend | **Delivering Now** |
| Skill Assessment Rubrics (4 Tracks + JSON Schema) | `docs/product/skill-assessment-rubrics.md`, `docs/product/skill-assessment-rubric.schema.json` | AI, Frontend, Backend | **Delivering Now** |

---

### P1 — AI Grounding & Product Validation (Next Sprint)
Goal: Supply realistic datasets for AI prompt/eval testing and validate core product assumptions without stalling coding.

| Deliverable | Target File | Consumers | Key Questions to Answer |
| :--- | :--- | :--- | :--- |
| AI Input/Output Example Datasets (4+ messy briefs -> structured JSON + clarification Qs + approved briefs) | `docs/test-cases/ai-brief-examples.md`, `docs/test-cases/brief-examples.json` | AI, QA, Demo | Does the AI accurately separate `confirmed` facts from `unclear` claims and `missing` fields without hallucinating? |
| Competitor Analysis (Upwork, Fiverr, LinkedIn, Contra, Toptal, MarketerHire) | `docs/research/competitor-analysis.md` | Product, Pitch | Where do existing marketplaces fail on brief quality, agency-grade skill fit, and community trust? |
| User Personas, Pain Points & Core Journeys | `docs/research/user-personas-and-journeys.md` | Frontend, Product | What are the exact friction points for (1) solo freelancers trying to pass agency standards and (2) small agency leads (2–15 staff) delegating work? |
| Fast Validation Micro-Interviews (5–8 freelancers + 3–5 agency leads) | `docs/research/validation-notes.md` | Whole Team | Which 3 missing brief fields cause the most rework? Would agencies adopt a standardized pre-brief + assessment gate? |

---

### P2 — Business Model & Hackathon Pitch (Parallel During Feature Freeze)
Goal: Package commercial viability and judge-ready storytelling once the prototype flow is working.

| Deliverable | Target File | Consumers | Key Scope |
| :--- | :--- | :--- | :--- |
| Pricing & Revenue Model | `docs/business-model/business-model.md` | Pitch, Product | Agency SaaS tiers, community hosting fees, project escrow/commission %, premium vetted talent recruiting, unit economics |
| Pitch Deck & Demo Script | `docs/presentation/pitch-deck-outline.md`, `docs/presentation/hackathon-script.md` | Whole Team | Problem, Solution, USP, Target Users, Competitor Matrix, Market Opportunity, Business Model, Future Scope, Live Demo Flow |

---

## Synchronization & Change Control

1. **Schema Freeze Rule**: Any field rename or enum change in `docs/product/*.schema.json` must be flagged to Backend, AI, and Frontend immediately and versioned (`schema_version`).
2. **Evidence Integrity**: Clearly label validated findings (with sources/interview counts) vs. working hypotheses so the pitch deck remains credible to judges.
3. **Single Source of Truth**: Keep `docs/` in GitHub synchronized with any shared Google Drive pitch/doc exports at each milestone.
