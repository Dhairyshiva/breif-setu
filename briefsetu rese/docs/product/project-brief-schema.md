# BRIEFSETU — Standard Project Brief Schema (v1.1.0)

**Platform**: BRIEFSETU (AI-Powered Freelancer & Agency Collaboration Platform)  
**Target Consumers**: Backend Developer (DB models & validation API), AI Developer (structured extraction & gap detection), Frontend Developer (brief builder, readiness meter & clarification UI).  
**Machine-Readable Contract**: [project-brief.schema.json](./project-brief.schema.json)

---

## 1. Core Design Principles

1. **Zero Hallucination Rule**: When BRIEFSETU's AI parses messy agency instructions (Slack, WhatsApp, email, voice transcript), unstated details MUST be marked `field_status: "missing"` (`value: null`), and ambiguous phrases (e.g., *"ASAP"*, *"make it pop"*, *"a few reels"*) MUST be marked `field_status: "unclear"` with the exact `source_quote`.
2. **Three Field Classifications**:
   - **Mandatory**: Must have `field_status = "confirmed"` before a brief can transition from draft to `ready_to_publish`.
   - **Conditional**: Becomes **Mandatory** when a trigger condition applies (e.g., `software_requirements` when editable source files or specific agency tools are required; `technical_specifications` for creative/production tracks).
   - **Optional**: Enhances brief clarity and match quality, never blocks publication.
3. **Deterministic Readiness Score (0–100)**: Calculated by Backend from confirmed mandatory + triggered conditional fields (never guessed by the LLM).

---

## 2. Field Classification Matrix

| # | Field Key | Display Label | Requirement Class | Condition (if Conditional) | Readiness Weight |
| :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `project_title` | Project Title | **Mandatory** | — | 5% |
| 2 | `objective` | Objective | **Mandatory** | — | 8% |
| 3 | `description` | Description | **Mandatory** | — | 7% |
| 4 | `scope` | Scope (`in_scope` / `out_of_scope`) | **Mandatory** (`in_scope`; `out_of_scope` Optional) | — | 10% |
| 5 | `deliverables` | Deliverables | **Mandatory** | — | 14% |
| 6 | `required_skills` | Required Skills | **Mandatory** | — | 6% |
| 7 | `assets` | Assets & Ownership | **Mandatory** | — | 9% |
| 8 | `references` | References | **Optional** | Recommended for creative/style alignment | 0% |
| 9 | `deadline` | Deadline & Milestones | **Mandatory** (`final_due_date`, `timezone`; `milestones` Optional) | — | 10% |
| 10 | `budget` | Budget & Payment Terms | **Mandatory** (`pricing_model`, `currency`, `amount_min`; `payment_schedule` Optional) | — | 10% |
| 11 | `software_requirements` | Software Requirements | **Conditional** | Mandatory if editable source files are requested OR agency pipeline mandates specific tools (e.g., Premiere Pro, Figma, Illustrator) | 5% |
| 12 | `technical_specifications` | Technical Specifications | **Conditional** | Mandatory for production tracks (`video_editing`, `graphic_design`, `logo_design`, `social_media_content`) | 6% |
| 13 | `revision_policy` | Revision Policy | **Mandatory** | — | 5% |
| 14 | `acceptance_criteria` | Acceptance Criteria | **Mandatory** | — | 5% |
| 15 | `communication_requirements` | Communication Requirements | **Optional** (Recommended) | Becomes Conditional-Mandatory for multi-milestone or retainer engagements | 0% |

> **Weight Normalization Rule**: If a conditional field does not apply (e.g., final MP4/PNG exports only with no source-file/tool constraint so `software_requirements` is N/A), Backend redistributes its weight to `deliverables` (+5%).

---

## 3. Grounding Envelope (Applied to Every Field)

Every top-level brief field uses this envelope so Frontend can highlight exact quotes and AI never fabricates data:

```json
{
  "field_status": "confirmed | unclear | missing | not_applicable",
  "source_quote": "exact substring copied from agency message, or null",
  "unclear_reason": "short explanation if unclear, or null",
  "value": "..."
}
```

---

## 4. Detailed Field Specifications

### `meta` (System Metadata)
- `schema_version`: `"1.1.0"` (Mandatory)
- `brief_id`: UUID | `null` (Backend-assigned on save)
- `agency_id`: UUID | `null`
- `community_id`: UUID | `null` (Optional — target BRIEFSETU vetted community)
- `category`: `"video_editing" | "graphic_design" | "logo_design" | "social_media_content" | "multi_disciplinary" | "other"` (Mandatory)
- `readiness_status`: `"incomplete_draft" | "needs_clarification" | "ready_to_publish" | "locked"` (Mandatory)
- `completeness_score`: Integer `0..100` (Mandatory, Backend-computed)
- `raw_input_text`: String | `null` (Original unstructured agency message)

### 1. `project_title` *(Mandatory)*
- Concise, specific title (5–140 chars), e.g., `"PulseHydrate 30s Launch Reels (3x Variants)"`. Generic labels like `"Need editor"` trigger `unclear`.

### 2. `objective` *(Mandatory)*
- `goal`: String | `null` — Primary business/campaign outcome (e.g., *"Drive paid Meta ad click-throughs for Q1 launch"*).
- `target_audience`: String | `null` — End audience (e.g., *"Gen-Z urban runners in India"*).
- `channels`: `string[]` (Optional) — Distribution platforms.

### 3. `description` *(Mandatory)*
- `summary`: String | `null` — Structured 2–4 sentence background context explaining the brand, product, campaign angle, and tone without burying specs inside prose.

### 4. `scope` *(Mandatory)*
- `in_scope`: `string[]` (Mandatory, >= 1 concrete task).
- `out_of_scope`: `string[]` (Optional — strongly recommended on fixed-price briefs).
- `assumptions`: `string[]` (Optional).

### 5. `deliverables` *(Mandatory)*
- Array of objects (>= 1 item):
  - `name`: String (Mandatory)
  - `quantity`: Integer >= 1 | `null` (Mandatory)
  - `format`: String | `null` (Mandatory — e.g., `"MP4 (H.264)"`, `"SVG + PNG"`, `"PDF Print-Ready"`)
  - `duration_or_size`: String | `null` (Conditional — required for video/design/social)
  - `notes`: String | `null` (Optional)

### 6. `required_skills` *(Mandatory)*
- `primary_track`: `"video_editing" | "graphic_design" | "logo_design" | "social_media_content" | "other"` (Mandatory)
- `skill_tags`: `string[]` (Mandatory, >= 1 tag)
- `minimum_difficulty_level`: `"beginner" | "intermediate" | "agency_ready" | "senior"` (Mandatory)
- `require_verified_badge`: Boolean (Default `true` on BRIEFSETU)
- `minimum_assessment_score`: Integer `0..100` | `null` (Optional; defaults to `75`)

### 7. `assets` *(Mandatory)*
- `client_provided`: Array of `{ name, status: "ready" | "pending_from_client" | "needed", availability_date }`
- `freelancer_to_source`: `string[]` (e.g., `"Royalty-free SFX"`, `"Stock lifestyle B-roll"`)
- `licensing_responsibility`: `"agency_pays" | "included_in_budget" | "royalty_free_only" | "tbd"` (Mandatory when third-party assets are involved)

### 8. `references` *(Optional)*
- Array of `{ type: "url" | "file" | "style_note" | "competitor_example", title, url_or_ref, note }`.

### 9. `deadline` *(Mandatory)*
- `final_due_date`: ISO-8601 date (`YYYY-MM-DD`) or datetime | `null` (Mandatory)
- `timezone`: IANA string e.g. `"Asia/Kolkata"`, `"America/New_York"` | `null` (Mandatory)
- `urgency`: `"standard" | "rush" | "flexible"` (Optional, default `"standard"`)
- `milestones`: Array of `{ title, due_date, deliverable_refs }` (Optional)

### 10. `budget` *(Mandatory)*
- `pricing_model`: `"fixed" | "hourly" | "per_deliverable" | "retainer" | "tbd"` (Mandatory)
- `currency`: ISO-4217 e.g. `"INR"`, `"USD"`, `"EUR"` | `null` (Mandatory)
- `amount_min`: Number >= 0 | `null` (Mandatory)
- `amount_max`: Number >= `amount_min` | `null` (Optional; `null` for exact fixed price)
- `payment_schedule`: `"50_50" | "milestone_based" | "100_on_completion" | "upfront_escrow" | "tbd"` (Optional)

### 11. `software_requirements` *(Conditional)*
- **Required when**: Agency expects editable project/source files OR requires compatibility with an internal team toolstack.
- `source_files_required`: Boolean | `null` (Mandatory to state `true`/`false` for design/video/logo)
- `required_tools`: `string[]` (e.g., `["Adobe Premiere Pro 2024+", "After Effects"]`, `["Figma"]`, `["Adobe Illustrator"]`)
- `version_or_plugin_notes`: String | `null` (Optional — e.g., *"No paid third-party plugins; use native Lumetri Color"* or *"Package fonts and linked assets"*)
- `handoff_format`: String | `null` (e.g., `".prproj + .mogrt"`, `"Figma edit access"`, `".ai outlined + live text copy"`)

### 12. `technical_specifications` *(Conditional)*
- **Required when**: `category` is `video_editing`, `graphic_design`, `logo_design`, or `social_media_content`.
- `aspect_ratios`: `string[]` (e.g., `["9:16", "4:5"]`)
- `dimensions`: String | `null` (e.g., `"1080x1920px"`, `"148x210mm + 3mm bleed"`)
- `resolution`: String | `null` (e.g., `"1080p"`, `"4K"`)
- `frame_rate`: String | `null` (e.g., `"30fps"`, `"60fps"`)
- `color_mode`: String | `null` (`"sRGB"`, `"CMYK"`)
- `dpi`: Integer | `null` (`72`, `300`)
- `file_formats`: `string[]`
- `captions_or_copy_required`: Boolean | `null`
- `brand_constraints`: `{ primary_colors: string[], fonts: string[], tone_of_voice: string | null }` (Optional)

### 13. `revision_policy` *(Mandatory)*
- `included_rounds`: Integer >= 0 | `null` (Mandatory)
- `feedback_turnaround_hours`: Integer >= 1 | `null` (Optional)
- `out_of_scope_change_policy`: `"hourly_add_on" | "fixed_per_round" | "new_change_order" | "tbd"` (Mandatory)

### 14. `acceptance_criteria` *(Mandatory)*
- `string[]` (Mandatory, >= 1 verifiable sign-off condition, e.g., `"All captions sit inside Reels safe zones with zero spelling errors"`).

### 15. `communication_requirements` *(Optional / Conditional on Multi-Milestone)*
- `primary_channel`: `"briefsetu_chat" | "slack" | "email" | "whatsapp" | "video_call" | "tbd"`
- `point_of_contact_role`: String | `null`
- `check_in_cadence`: `"async_only" | "milestone_updates" | "weekly_sync" | "tbd"`
- `expected_response_sla_hours`: Integer | `null`

---

## 5. AI Clarification Questions (`clarification_questions`)

```json
{
  "question_id": "q_01",
  "priority": "blocking | important | nice_to_have",
  "target_field": "budget.amount_min",
  "question": "What is your approved budget range and currency for these 3 reels?",
  "why_it_matters": "Verified editors cannot bid accurately without knowing budget bounds.",
  "suggested_options": ["INR 8,000–12,000 fixed", "INR 12,000–18,000 fixed", "Custom range"]
}
```
