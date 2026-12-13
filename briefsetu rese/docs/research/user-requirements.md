# BRIEFSETU — User Research, Personas & Product Requirements

**Target Consumers**: Frontend Developer (user journeys, UI states, forms), Backend Developer (roles & permissions), Product Team.  
**Problem Validation**: Synthesizes industry workflow friction across small creative agencies (2–25 staff) and independent creative freelancers (video editors, graphic/logo designers, social content creators).

---

## 1. Core Stakeholder Needs & Pain Points

### A. Freelancer Needs & Skill Verification Problems
- **Expectation Opacity**: Freelancers know tool basics (CapCut/Premiere/Canva/Figma) but don't know **agency-grade production standards** (e.g., `-14 LUFS` dialogue leveling, TikTok/Reels UI safe zones, `CMYK 300 DPI + 3mm bleed`, outlined vector `.svg`/`.ai` exports).
- **Wasted Proposal Effort**: On Upwork/Fiverr, skilled newcomers spend money/time bidding against unvetted spam with zero feedback when rejected.
- **Scope Creep from Vague Briefs**: Without clear revision limits, asset lists, and acceptance criteria, fixed-price projects balloon 2–3x in unpaid hours.
- **What Freelancers Need from BRIEFSETU**:
  1. Realistic, brief-driven practical skill tests across clear difficulty levels (`Beginner`, `Intermediate / Agency-Ready`, `Senior`).
  2. Transparent 100-point rubric feedback showing exact strengths, technical gaps, and retake paths.
  3. Verified badges that unlock high-trust agency communities without bidding wars.
  4. Standardized, ambiguity-free briefs with locked deliverables, software specs, deadlines, and revision rules before starting work.

### B. Small Agency Needs (2–25 People)
- **Onboarding & Vetting Bottleneck**: Account managers and creative directors spend 4–8 hours/week reviewing bloated portfolios that still fail basic production handoffs (missing project files, wrong aspect ratios, late edits).
- **Unstructured Internal-to-External Handoffs**: Clients send messy WhatsApp voice notes or Slack fragments to the agency, and the agency forwards that same chaos to freelancers.
- **What Small Agencies Need from BRIEFSETU**:
  1. Paste any messy client/internal message -> get an editable, structured brief + prioritized clarification questions in < 30 seconds.
  2. A deterministic **Brief Readiness Score** that catches missing deadlines, budgets, software constraints, and asset dependencies *before* assigning talent.
  3. A curated talent bench / community filtered by verified assessment tier (`Agency-Ready >= 75`, `Senior >= 85`).

### C. Trust, Verification & Communication Requirements
- **Identity & Originality Trust**: Practical assessments must test live problem-solving + source-file/timeline proof (not just polished final JPEGs that could be copied or template-ripped).
- **Quote-Grounded Transparency**: Every AI-extracted brief item must cite the agency's exact `source_quote` and never fabricate dates or budgets—building trust with both sides.
- **Single Source of Truth**: Once both parties approve a brief, it locks as the reference acceptance checklist for revisions and payment release.

---

## 2. Primary User Personas

| Persona | Profile | Primary Frustration | BRIEFSETU Success Metric |
| :--- | :--- | :--- | :--- |
| **1. Aarav — Independent Video Editor & Motion Designer** | 23 yrs, 2 yrs freelance experience, uses Premiere Pro & After Effects | Gets ghosted on Upwork; unsure if his Reels meet agency ad standards; clients send raw clips with *"make it viral by tomorrow"* | Passes `ASSESS-VE-MID-01` (82/100), earns **Agency-Ready** badge, joins 2 agency communities, receives pre-structured briefs with exact specs |
| **2. Meera — Co-Founder & Creative Lead, Boutique Social Agency** | 31 yrs, runs 7-person D2C creative agency in Bengaluru | Spends hours rewriting client WhatsApp notes into briefs and fixing freelancers' broken exports/safe-zone mistakes | Pastes raw client chat -> answers 4 blocking AI questions -> publishes 100% ready brief -> matches vetted talent in minutes |
| **3. Kabir — Brand & Logo Designer** | 26 yrs, Illustrator/Figma specialist | Clients ask for *"minimal logo, all files, $200"* then demand 8 revision rounds and packaging files | BRIEFSETU enforces concept count, `.ai/.svg` software requirements, 2-round revision cap, and clear acceptance criteria |

---

## 3. Core Frontend User Journeys (Implementation-Ready)

### Journey 1: Agency "Messy Message -> Published Brief" Flow
1. **Input**: Agency clicks **Create Brief** -> pastes raw WhatsApp/Slack/email text + selects track (`Video Editing`, `Graphic Design`, etc.).
2. **AI Structuring View**:
   - Left panel: **Brief Readiness Meter (0–100%)** + structured 15-field form with color-coded badges (`Confirmed` = Green with `source_quote` tooltip, `Unclear` = Amber, `Missing` = Red).
   - Right panel: **Prioritized Clarification Questions** (`Blocking` first, then `Important`, `Nice-to-have`) with one-click suggested answer chips + inline input fields.
3. **Resolution & Lock**: Answering blocking questions updates fields to `Confirmed`, pushes Readiness Score to **100%**, and unlocks **Publish to Community / Verified Talent**.

### Journey 2: Freelancer "Skill Assessment -> Community Unlock" Flow
1. **Track & Level Selection**: Freelancer chooses track (`Video Editing`, `Graphic Design`, `Logo Design`, `Social Media Content`) and difficulty level (`Beginner`, `Intermediate / Agency-Ready`, `Senior`).
2. **Assessment Workspace**: Views concrete practical brief, downloadable/reference asset specs, expected output checklist, diagnostic questions, and countdown/time-box guidance.
3. **Submission**: Uploads deliverables + timeline/layer proof + answers diagnostic questions.
4. **Scorecard & Feedback View**:
   - Displays Overall Score (`/100`), Pass/Developing/Not-Ready badge, per-dimension bar chart (highlighting critical floors), Strengths, Specific Gaps + How to Fix, and unlocked Communities/Briefs.

### Journey 3: Freelancer "Review Brief & Accept" Flow
1. Freelancer opens matched brief -> sees **100% Verified Brief Badge**, clear Deliverables, Software Requirements, Assets status (`Ready` vs `Pending`), Budget, Deadline + Timezone, Revision Policy, and Acceptance Criteria checklist.
2. Zero guesswork -> accepts brief or flags an asset blocker directly against the structured field.
