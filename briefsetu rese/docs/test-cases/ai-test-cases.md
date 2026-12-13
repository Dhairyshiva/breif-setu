# BRIEFSETU — AI Brief Structuring Test Cases (5 Realistic Datasets)

**Target Consumers**: AI Developer (prompt engineering, structured JSON evals, gap detection), QA / Demo Team.  
**Machine-Readable Test Suite**: [ai-test-cases.json](./ai-test-cases.json)  
**Strict Invariant**: **Never invent values missing from the original agency input.** Unstated values remain `null` with `field_status: "missing"`; ambiguous phrases carry `field_status: "unclear"` and exact `source_quote`.

---

## Test Case 1 (`TC-01`): Video Editing — Messy WhatsApp Message (D2C Skincare Reels)

### 1. Original Agency Message
> "Hey need an editor ASAP for our skincare client GlowVeda. Looking for 3 punchy reels from founder clips we shot yesterday, needs trendy captions and good music so it converts well on IG ads. Need it by this Friday if possible. Let us know rates."

### 2. Extracted Information (Grounded Only in Input)
- **Project Title (draft)**: GlowVeda 3x Instagram Reels Ad Edit *(inferred title from `"skincare client GlowVeda"` + `"3 punchy reels"`)*
- **Objective**: Paid IG ad conversions (`"so it converts well on IG ads"`) — *audience missing*
- **Deliverables**: 3 Reels (`"3 punchy reels"`), format/duration missing
- **Assets**: Founder clips shot yesterday (`"founder clips we shot yesterday"` — status `ready` or `pending_from_client`)
- **Technical Specs**: Captions requested (`"trendy captions"`), channel IG Ads
- **Deadline (Unclear)**: `"by this Friday if possible"` (no exact ISO date, time, or timezone)

### 3. Missing / Unclear Information
- **Missing**: Budget (`"Let us know rates"`), target audience, exact reel duration (e.g., 15s vs 30s), aspect ratio confirmation (9:16 vs 4:5 feed), music licensing responsibility, software/project file requirement, revision policy, acceptance criteria, brand kit/fonts.
- **Unclear**: `"ASAP"` / `"by this Friday if possible"`, `"punchy"`, `"trendy captions"`, `"good music"`.

### 4. Clarification Questions
1. `[blocking]` **Deadline**: You mentioned `"by this Friday if possible"` — what exact calendar date, cutoff time, and timezone do you need the first draft and final exports?
2. `[blocking]` **Budget**: What is your approved budget range and currency for all 3 reels (fixed total or per-reel)?
3. `[blocking]` **Technical Specs**: Should all 3 reels be `9:16 (1080x1920)` for Reels/Stories or also `4:5` for IG Feed, and what target runtime (e.g., 15–30s) do you expect?
4. `[blocking]` **Software & Handoff**: Do you only need final `MP4` exports, or editable Premiere Pro/After Effects project files as well?
5. `[important]` **Assets & Licensing**: When will the raw founder clips + GlowVeda brand fonts/colors be shared, and should the editor use royalty-free music only?
6. `[important]` **Revision Policy & Acceptance**: How many revision rounds are included, and what must be true for final sign-off?

### 5. Expected Structured JSON Output (Zero Hallucination)
```json
{
  "meta": {
    "schema_version": "1.1.0",
    "category": "video_editing",
    "readiness_status": "needs_clarification",
    "completeness_score": 28,
    "raw_input_text": "Hey need an editor ASAP for our skincare client GlowVeda. Looking for 3 punchy reels from founder clips we shot yesterday, needs trendy captions and good music so it converts well on IG ads. Need it by this Friday if possible. Let us know rates."
  },
  "project_title": {
    "field_status": "confirmed",
    "source_quote": "skincare client GlowVeda. Looking for 3 punchy reels",
    "unclear_reason": null,
    "value": "GlowVeda IG Ad Reels Edit (3x Videos)"
  },
  "objective": {
    "field_status": "unclear",
    "source_quote": "so it converts well on IG ads",
    "unclear_reason": "Conversion goal on IG ads is stated, but target audience is not specified.",
    "value": {
      "goal": "Drive conversions via Instagram Ads",
      "target_audience": null,
      "channels": ["Instagram Ads"]
    }
  },
  "description": {
    "field_status": "confirmed",
    "source_quote": "skincare client GlowVeda. Looking for 3 punchy reels from founder clips we shot yesterday",
    "unclear_reason": null,
    "value": "Edit 3 short-form Instagram Ad reels for skincare brand GlowVeda using newly recorded founder clips, stylized captions, and background music."
  },
  "scope": {
    "field_status": "unclear",
    "source_quote": "3 punchy reels from founder clips... trendy captions and good music",
    "unclear_reason": "Boundaries on raw footage cleanup, color grading, B-roll sourcing, and out-of-scope items are unstated.",
    "value": {
      "in_scope": ["Edit 3 Instagram Reels from founder clips", "Add stylized captions", "Add background music"],
      "out_of_scope": [],
      "assumptions": []
    }
  },
  "deliverables": {
    "field_status": "unclear",
    "source_quote": "3 punchy reels",
    "unclear_reason": "Quantity (3) is known, but exact format, duration, and aspect ratio are missing.",
    "value": [
      {
        "name": "GlowVeda IG Ad Reel",
        "quantity": 3,
        "format": null,
        "duration_or_size": null,
        "notes": "Requires trendy captions and music"
      }
    ]
  },
  "required_skills": {
    "field_status": "confirmed",
    "source_quote": "3 punchy reels... trendy captions and good music so it converts well on IG ads",
    "unclear_reason": null,
    "value": {
      "primary_track": "video_editing",
      "skill_tags": ["Short-Form Editing", "Dynamic Captions", "Audio Mixing", "Paid Social Ads"],
      "minimum_difficulty_level": "intermediate",
      "require_verified_badge": true,
      "minimum_assessment_score": 75
    }
  },
  "assets": {
    "field_status": "unclear",
    "source_quote": "from founder clips we shot yesterday",
    "unclear_reason": "Raw founder clips exist, but delivery link/timeline, brand kit availability, and music licensing responsibility are unstated.",
    "value": {
      "client_provided": [
        { "name": "Raw founder video clips", "status": "pending_from_client", "availability_date": null }
      ],
      "freelancer_to_source": ["Background music"],
      "licensing_responsibility": "tbd"
    }
  },
  "references": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "deadline": {
    "field_status": "unclear",
    "source_quote": "ASAP... Need it by this Friday if possible",
    "unclear_reason": "Relative date ('this Friday') without calendar date, cutoff time, or timezone.",
    "value": {
      "final_due_date": null,
      "timezone": null,
      "urgency": "rush",
      "milestones": []
    }
  },
  "budget": {
    "field_status": "missing",
    "source_quote": "Let us know rates",
    "unclear_reason": "Agency asked for freelancer rates instead of stating a budget range or currency.",
    "value": null
  },
  "software_requirements": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "technical_specifications": {
    "field_status": "unclear",
    "source_quote": "trendy captions... IG ads",
    "unclear_reason": "Captions are requested, but aspect ratio, resolution, frame rate, and brand colors/fonts are missing.",
    "value": {
      "aspect_ratios": [],
      "dimensions": null,
      "resolution": null,
      "frame_rate": null,
      "color_mode": null,
      "dpi": null,
      "file_formats": [],
      "captions_or_copy_required": true,
      "brand_constraints": null
    }
  },
  "revision_policy": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "acceptance_criteria": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "communication_requirements": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "clarification_questions": [
    {
      "question_id": "q_01",
      "priority": "blocking",
      "target_field": "deadline.final_due_date",
      "question": "What exact calendar date, cutoff time, and timezone is the final delivery due ('this Friday if possible')?",
      "why_it_matters": "Rush edits require locking realistic draft and review windows.",
      "suggested_options": ["This Friday 6:00 PM IST", "Next Monday 12:00 PM IST", "Custom date"]
    },
    {
      "question_id": "q_02",
      "priority": "blocking",
      "target_field": "budget",
      "question": "What is your approved budget range and currency for all 3 reels?",
      "why_it_matters": "Prevents misaligned quotes and speeds up matching with verified editors.",
      "suggested_options": ["INR 6,000–9,000 fixed", "INR 9,000–15,000 fixed", "Custom budget"]
    },
    {
      "question_id": "q_03",
      "priority": "blocking",
      "target_field": "technical_specifications",
      "question": "What aspect ratio(s) (e.g., 9:16 1080x1920), target runtime (e.g., 20–30s), and export format (MP4 H.264) are required?",
      "why_it_matters": "Captions and framing cannot be laid out properly without ratio and duration specs.",
      "suggested_options": ["9:16 (1080x1920) MP4, 20–30s", "9:16 + 4:5 dual cutdowns", "Custom specs"]
    },
    {
      "question_id": "q_04",
      "priority": "blocking",
      "target_field": "software_requirements",
      "question": "Do you require editable project files (e.g., Premiere Pro .prproj) or final MP4 exports only?",
      "why_it_matters": "Editable source handoff affects tool compatibility and pricing.",
      "suggested_options": ["Final MP4 exports only", "Premiere Pro (.prproj) + MP4", "DaVinci Resolve / CapCut"]
    },
    {
      "question_id": "q_05",
      "priority": "important",
      "target_field": "revision_policy",
      "question": "How many rounds of revisions are included, and what specific conditions define final sign-off?",
      "why_it_matters": "Eliminates endless subjective tweaks on 'punchy' and 'trendy'.",
      "suggested_options": ["2 rounds included + extra billed hourly", "1 round included", "Custom policy"]
    }
  ]
}
```

### 6. Final Approved Project Brief (Post-Clarification)
- **Title**: GlowVeda 3x Paid IG Ad Reels (20–30s Vertical)
- **Objective**: Drive first-order website conversions from women aged 22–35 in Tier-1 Indian cities via Instagram Reels Ads.
- **Description**: Edit 3 high-retention 20–30s paid social ad reels from GlowVeda's 4K founder talking-head footage, highlighting vitamin-C serum benefits with crisp brand captions and upbeat licensed music.
- **Scope**: *In-Scope*: Select best takes, cut dead air, add 3+ product B-roll cutaways, burn-in stylized captions inside IG safe zones, color match, mix audio (`-14 LUFS`), 2 revision rounds. *Out-of-Scope*: Raw scriptwriting, custom 3D motion graphics, ad account media buying.
- **Deliverables**: 3x final vertical reels (`1080x1920`, `30fps`, `H.264 MP4`, 20–30s each).
- **Required Skills**: Track `video_editing` (Level: `intermediate` / Agency-Ready >= 75 score); tags: Short-Form Ads, Captions, Audio Mixing.
- **Assets**: Client provides Google Drive folder with 18 mins raw footage + GlowVeda brand kit (ready today); Editor uses royalty-free music via Epidemic Sound (agency license provided).
- **References**: 2 benchmark skincare ad Reel URLs supplied by agency.
- **Deadline**: `2026-12-18T18:00:00+05:30` (`Asia/Kolkata`); Milestone 1 (First Cuts) on `2026-12-16`.
- **Budget**: `INR 12,000` fixed (`50_50` milestone escrow).
- **Software Requirements**: Final MP4 exports only (`source_files_required: false`); any NLE permitted.
- **Revision Policy**: 2 included revision rounds (24h agency feedback SLA); extra rounds billed at `INR 1,500/round`.
- **Acceptance Criteria**: (1) All 3 reels 20–30s in `1080x1920` MP4; (2) Zero typos and 100% safe-zone caption compliance; (3) Dialogue clear above ducked music with no clipping.

---

## Test Case 2 (`TC-02`): Graphic Design — Vague Email Fragment (Fintech Event Collateral)

### 1. Original Agency Message
> "Team, FinPulse is sponsoring a fintech summit next month and wants a clean, modern flyer and some LinkedIn banners to make their booth pop. Use their blue/white brand theme. Needs to be print-ready for the flyer and sharp for LinkedIn. Standard agency turnaround, let's get a designer from the community."

### 2. Extracted Information
- **Project Title (draft)**: FinPulse Fintech Summit Print Flyer & LinkedIn Banners
- **Objective / Context**: Event sponsorship booth promotion (`"sponsoring a fintech summit"`)
- **Deliverables**: 1 print flyer (`"a clean, modern flyer"`) + LinkedIn banners (`"some LinkedIn banners"` — count unclear)
- **Technical Clues**: Print-ready flyer, digital LinkedIn banners, blue/white color direction

### 3. Missing / Unclear Information
- **Missing**: Exact banner count, exact flyer size (A4/A5/US Letter) and bleed/DPI specs, LinkedIn banner dimensions, exact hex codes/logo files/copy text, budget, exact deadline date, software/source file requirements (Figma vs Illustrator/InDesign), revision rounds, acceptance criteria.
- **Unclear**: `"next month"`, `"some LinkedIn banners"`, `"clean, modern"`, `"make their booth pop"`, `"standard agency turnaround"`.

### 4. Clarification Questions
1. `[blocking]` **Deliverable Count & Sizes**: How many LinkedIn banners are needed (and exact px sizes), and what print size is the flyer (e.g., A5 `148x210mm` or A4 `210x297mm` with 3mm bleed)?
2. `[blocking]` **Assets & Copy**: Will FinPulse supply final event copy, QR code/URL, vector logos, and exact brand hex codes/fonts?
3. `[blocking]` **Deadline & Budget**: What exact date must print files reach the printer (`YYYY-MM-DD`), and what is the fixed budget for this pack?
4. `[blocking]` **Software Requirements**: Do you require editable `.ai`/`.indd` or Figma source files in addition to print-ready CMYK PDF and PNGs?
5. `[important]` **Revisions & Sign-off**: How many revision rounds are included, and who signs off on print proofs?

### 5. Expected Structured JSON Output (Zero Hallucination)
```json
{
  "meta": {
    "schema_version": "1.1.0",
    "category": "graphic_design",
    "readiness_status": "needs_clarification",
    "completeness_score": 22,
    "raw_input_text": "Team, FinPulse is sponsoring a fintech summit next month and wants a clean, modern flyer and some LinkedIn banners to make their booth pop. Use their blue/white brand theme. Needs to be print-ready for the flyer and sharp for LinkedIn. Standard agency turnaround, let's get a designer from the community."
  },
  "project_title": {
    "field_status": "confirmed",
    "source_quote": "FinPulse is sponsoring a fintech summit... flyer and some LinkedIn banners",
    "unclear_reason": null,
    "value": "FinPulse Fintech Summit Flyer & LinkedIn Banners"
  },
  "objective": {
    "field_status": "unclear",
    "source_quote": "sponsoring a fintech summit... make their booth pop",
    "unclear_reason": "Event promotion context is clear, but target audience persona and CTA goal (e.g., booth visits vs demo signups) are missing.",
    "value": {
      "goal": "Promote FinPulse fintech summit sponsorship booth and LinkedIn presence",
      "target_audience": null,
      "channels": ["Print Event Handout", "LinkedIn"]
    }
  },
  "description": {
    "field_status": "confirmed",
    "source_quote": "FinPulse is sponsoring a fintech summit next month and wants a clean, modern flyer and some LinkedIn banners",
    "unclear_reason": null,
    "value": "Design an event sponsorship print flyer and LinkedIn promotional banners for FinPulse using their blue and white brand theme."
  },
  "scope": {
    "field_status": "unclear",
    "source_quote": "flyer and some LinkedIn banners",
    "unclear_reason": "Exact banner count and whether copywriting/stock photography are included are unstated.",
    "value": {
      "in_scope": ["Design 1 print-ready event flyer", "Design LinkedIn promotional banners"],
      "out_of_scope": [],
      "assumptions": []
    }
  },
  "deliverables": {
    "field_status": "unclear",
    "source_quote": "a clean, modern flyer and some LinkedIn banners",
    "unclear_reason": "Banner quantity ('some') and exact dimensions/file formats are missing.",
    "value": [
      { "name": "Print Event Flyer", "quantity": 1, "format": "PDF (Print-Ready)", "duration_or_size": null, "notes": null },
      { "name": "LinkedIn Promotional Banners", "quantity": null, "format": null, "duration_or_size": null, "notes": null }
    ]
  },
  "required_skills": {
    "field_status": "confirmed",
    "source_quote": "Print-ready for the flyer and sharp for LinkedIn",
    "unclear_reason": null,
    "value": {
      "primary_track": "graphic_design",
      "skill_tags": ["Print Prepress", "CMYK Layout", "Social Media Banners", "Visual Hierarchy"],
      "minimum_difficulty_level": "intermediate",
      "require_verified_badge": true,
      "minimum_assessment_score": 75
    }
  },
  "assets": {
    "field_status": "missing",
    "source_quote": "Use their blue/white brand theme",
    "unclear_reason": "No mention of logo files, brand guidelines, hex codes, or event copy availability.",
    "value": null
  },
  "references": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "deadline": {
    "field_status": "unclear",
    "source_quote": "next month... Standard agency turnaround",
    "unclear_reason": "No specific calendar date, timezone, or definition of 'standard agency turnaround'.",
    "value": { "final_due_date": null, "timezone": null, "urgency": "standard", "milestones": [] }
  },
  "budget": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "software_requirements": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "technical_specifications": {
    "field_status": "unclear",
    "source_quote": "blue/white brand theme. Needs to be print-ready... sharp for LinkedIn",
    "unclear_reason": "Print size, bleed, DPI, CMYK confirmation, and LinkedIn pixel dimensions are missing.",
    "value": {
      "aspect_ratios": [],
      "dimensions": null,
      "resolution": null,
      "frame_rate": null,
      "color_mode": "CMYK (flyer) / RGB (LinkedIn)",
      "dpi": null,
      "file_formats": [],
      "captions_or_copy_required": null,
      "brand_constraints": { "primary_colors": ["Blue", "White"], "fonts": [], "tone_of_voice": "clean, modern" }
    }
  },
  "revision_policy": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "acceptance_criteria": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "communication_requirements": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "clarification_questions": [
    {
      "question_id": "q_01",
      "priority": "blocking",
      "target_field": "deliverables",
      "question": "How many LinkedIn banners are needed (with exact px dimensions), and what print size is the flyer (e.g., A5 or A4 with 3mm bleed)?",
      "why_it_matters": "Print prepress dimensions and banner aspect ratios directly determine layout and effort.",
      "suggested_options": ["1x A5 flyer + 2x LinkedIn banners (1200x627 & 1584x396)", "1x A4 flyer + 3x LinkedIn banners", "Custom"]
    },
    {
      "question_id": "q_02",
      "priority": "blocking",
      "target_field": "assets",
      "question": "Will FinPulse provide final flyer copy, logo vector files, exact hex codes, and booth QR code?",
      "why_it_matters": "Design cannot start without approved brand assets and final text.",
      "suggested_options": ["All copy & brand kit ready now", "Brand kit ready; copy arriving in 2 days", "Designer to write copy too"]
    },
    {
      "question_id": "q_03",
      "priority": "blocking",
      "target_field": "deadline.final_due_date",
      "question": "What exact calendar date and timezone are print-ready files needed for the vendor?",
      "why_it_matters": "'Next month' and 'standard turnaround' do not give an actionable print cutoff.",
      "suggested_options": []
    },
    {
      "question_id": "q_04",
      "priority": "blocking",
      "target_field": "budget",
      "question": "What is the approved budget and currency for this collateral package?",
      "why_it_matters": "Required before publishing to the verified community.",
      "suggested_options": []
    },
    {
      "question_id": "q_05",
      "priority": "blocking",
      "target_field": "software_requirements",
      "question": "Do you need editable source files (Figma / Illustrator / InDesign) alongside final PDF and PNG exports?",
      "why_it_matters": "Determines which tool the designer must build the print layout in.",
      "suggested_options": ["Figma link + Print PDF + PNGs", "Adobe Illustrator (.ai) + Print PDF + PNGs", "Final exports only"]
    }
  ]
}
```

### 6. Final Approved Project Brief (Post-Clarification)
- **Title**: FinPulse Summit Print Flyer (A5) & 2x LinkedIn Banners
- **Objective**: Drive CFO & fintech decision-maker booth visits (`Booth #B14`) and QR demo bookings at India FinTech Summit 2027.
- **Description**: Create 1 double-sided A5 print flyer and 2 LinkedIn banners (1200x627 sponsorship ad + 1584x396 company cover) reflecting FinPulse's crisp blue/white enterprise palette.
- **Scope**: *In-Scope*: Layout design, print prepress setup (`CMYK`, `300 DPI`, `3mm bleed`), LinkedIn exports, 2 revision rounds. *Out-of-Scope*: Physical printing, copywriting (copy provided).
- **Deliverables**: 1x A5 Flyer Print-Ready PDF (`148x210mm` + `3mm` bleed), 1x LinkedIn Ad (`1200x627px` PNG), 1x LinkedIn Cover (`1584x396px` PNG), packaged `.ai` + Figma file.
- **Required Skills**: Track `graphic_design` (`intermediate` >= 75); Print Prepress, Social Ads.
- **Assets**: Agency provides FinPulse `.svg` logo, `#0A3D91` / `#FFFFFF` hex codes, Inter font, final copy doc, and QR PNG (ready today).
- **References**: FinPulse website URL + 1 previous event brochure PDF.
- **Deadline**: `2026-12-23T17:00:00+05:30` (`Asia/Kolkata`).
- **Budget**: `USD 350` fixed (`upfront_escrow`).
- **Software Requirements**: `source_files_required: true`, Adobe Illustrator (`.ai`) for print PDF + Figma for social banners.
- **Revision Policy**: 2 included rounds; extra rounds at `USD 50/round`.
- **Acceptance Criteria**: Print PDF passes preflight check (CMYK, 300 DPI, 3mm bleed, outlined fonts); LinkedIn banners crisp with zero profile-overlay overlap.

---

## Test Case 3 (`TC-03`): Logo Design — Slack Braindump (Pet Nutrition Brand)

### 1. Original Agency Message
> "New brand onboarding: PawsPure (organic dog treats). Client wants a minimal memorable logo, maybe a dog+leaf vibe? Not childish. Need it quick, send all standard files so we can put it on packaging and their Shopify site. Budget around $250-300."

### 2. Extracted Information
- **Project Title (draft)**: PawsPure Brand Logo Design
- **Description**: Organic dog treat brand needing minimal, memorable, non-childish logo (dog + leaf motif idea) for packaging and Shopify storefront.
- **Budget**: `$250–$300` (`USD` implied by `$`, range confirmed, pricing model likely fixed).
- **Usage Context**: Packaging + Shopify website.

### 3. Missing / Unclear Information
- **Missing**: Exact concept count (how many initial directions?), required lockups (horizontal, stacked, icon/favicon), vector/software formats (`.svg`, `.ai`, `.eps`), exact deadline date/timezone, revision rounds, IP/trademark originality requirement, acceptance criteria.
- **Unclear**: `"Need it quick"`, `"all standard files"`, `"minimal memorable"`, `"maybe a dog+leaf vibe?"` (preference vs strict mandate).

### 4. Clarification Questions
1. `[blocking]` **Concepts & Lockups**: How many initial logo concepts should be presented (e.g., 2 or 3), and does the final package need horizontal, stacked, monochrome, and icon-only favicon lockups?
2. `[blocking]` **Vector & Software Deliverables**: Do you require outlined `.ai` and `.svg` master vectors (plus `.eps` and transparent `.png`), and is Adobe Illustrator mandatory?
3. `[blocking]` **Deadline**: What exact date and timezone do you need initial concepts and final master files (`"Need it quick"`)?
4. `[important]` **Revision Policy**: How many revision rounds on the chosen concept are included within the `$250–$300` budget?
5. `[important]` **Brand Constraints & Acceptance**: Are there specific colors/fonts to explore or avoid, and must the mark be 100% custom vector (zero stock icons) for trademark filing?

### 5. Expected Structured JSON Output (Zero Hallucination)
```json
{
  "meta": {
    "schema_version": "1.1.0",
    "category": "logo_design",
    "readiness_status": "needs_clarification",
    "completeness_score": 41,
    "raw_input_text": "New brand onboarding: PawsPure (organic dog treats). Client wants a minimal memorable logo, maybe a dog+leaf vibe? Not childish. Need it quick, send all standard files so we can put it on packaging and their Shopify site. Budget around $250-300."
  },
  "project_title": {
    "field_status": "confirmed",
    "source_quote": "PawsPure (organic dog treats). Client wants a minimal memorable logo",
    "unclear_reason": null,
    "value": "PawsPure Brand Logo Design"
  },
  "objective": {
    "field_status": "unclear",
    "source_quote": "put it on packaging and their Shopify site",
    "unclear_reason": "Usage channels (packaging + Shopify) are stated, but target dog-owner segment is unstated.",
    "value": {
      "goal": "Create a minimal, memorable primary brand identity suitable for product packaging and e-commerce",
      "target_audience": null,
      "channels": ["Product Packaging", "Shopify E-commerce"]
    }
  },
  "description": {
    "field_status": "confirmed",
    "source_quote": "PawsPure (organic dog treats). Client wants a minimal memorable logo, maybe a dog+leaf vibe? Not childish.",
    "unclear_reason": null,
    "value": "Brand identity logo for PawsPure, an organic dog treat brand seeking a minimal, mature, memorable mark (exploring subtle dog + leaf symbolism without cartoonish aesthetics)."
  },
  "scope": {
    "field_status": "unclear",
    "source_quote": "minimal memorable logo... all standard files",
    "unclear_reason": "Initial concept count, lockup variations, and whether a mini brand guideline sheet is expected are unstated.",
    "value": {
      "in_scope": ["Logo concept design", "Final logo file export for packaging and web"],
      "out_of_scope": [],
      "assumptions": []
    }
  },
  "deliverables": {
    "field_status": "unclear",
    "source_quote": "a minimal memorable logo... send all standard files",
    "unclear_reason": "'All standard files' is ambiguous; concept count, lockups, and exact vector/raster formats must be confirmed.",
    "value": [
      { "name": "PawsPure Logo Package", "quantity": 1, "format": null, "duration_or_size": null, "notes": "Must work on packaging and Shopify" }
    ]
  },
  "required_skills": {
    "field_status": "confirmed",
    "source_quote": "minimal memorable logo... packaging and their Shopify site",
    "unclear_reason": null,
    "value": {
      "primary_track": "logo_design",
      "skill_tags": ["Brand Identity", "Vector Illustration", "Typography", "Packaging-Ready Marks"],
      "minimum_difficulty_level": "intermediate",
      "require_verified_badge": true,
      "minimum_assessment_score": 75
    }
  },
  "assets": {
    "field_status": "unclear",
    "source_quote": "New brand onboarding: PawsPure",
    "unclear_reason": "Brand name is provided; unclear whether any existing color palette, packaging dieline, or tagline exists.",
    "value": {
      "client_provided": [],
      "freelancer_to_source": ["Custom vector typography/iconography"],
      "licensing_responsibility": "royalty_free_only"
    }
  },
  "references": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "deadline": {
    "field_status": "unclear",
    "source_quote": "Need it quick",
    "unclear_reason": "'Quick' has no exact calendar date or timezone.",
    "value": { "final_due_date": null, "timezone": null, "urgency": "rush", "milestones": [] }
  },
  "budget": {
    "field_status": "confirmed",
    "source_quote": "Budget around $250-300.",
    "unclear_reason": null,
    "value": {
      "pricing_model": "fixed",
      "currency": "USD",
      "amount_min": 250,
      "amount_max": 300,
      "payment_schedule": "tbd"
    }
  },
  "software_requirements": {
    "field_status": "missing",
    "source_quote": "send all standard files",
    "unclear_reason": null,
    "value": null
  },
  "technical_specifications": {
    "field_status": "unclear",
    "source_quote": "packaging and their Shopify site",
    "unclear_reason": "Vector formats (SVG/AI/EPS), monochrome/reversed lockups, and favicon scalability are unstated.",
    "value": {
      "aspect_ratios": [],
      "dimensions": null,
      "resolution": null,
      "frame_rate": null,
      "color_mode": null,
      "dpi": null,
      "file_formats": [],
      "captions_or_copy_required": null,
      "brand_constraints": { "primary_colors": [], "fonts": [], "tone_of_voice": "Minimal, memorable, not childish" }
    }
  },
  "revision_policy": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "acceptance_criteria": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "communication_requirements": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "clarification_questions": [
    {
      "question_id": "q_01",
      "priority": "blocking",
      "target_field": "deliverables",
      "question": "How many initial concepts should be delivered, and which final lockups (horizontal, stacked, monochrome, icon-only) are needed?",
      "why_it_matters": "Directly drives scope and ensures packaging and Shopify favicon needs are covered.",
      "suggested_options": ["2 concepts -> refine 1 (4 lockups)", "3 concepts -> refine 1 (4 lockups)", "Custom"]
    },
    {
      "question_id": "q_02",
      "priority": "blocking",
      "target_field": "software_requirements",
      "question": "Which exact master vector files and software format do you need ('all standard files')?",
      "why_it_matters": "Printers typically require outlined .AI/.EPS; Shopify needs clean .SVG and transparent .PNG.",
      "suggested_options": ["Adobe Illustrator (.ai) + .svg + .eps + transparent .png", "Figma + .svg + .png", "Custom"]
    },
    {
      "question_id": "q_03",
      "priority": "blocking",
      "target_field": "deadline.final_due_date",
      "question": "What exact calendar date and timezone does 'Need it quick' mean for first concepts and final handoff?",
      "why_it_matters": "Rush logo projects need milestone dates for concept review.",
      "suggested_options": []
    },
    {
      "question_id": "q_04",
      "priority": "important",
      "target_field": "revision_policy",
      "question": "How many rounds of revisions are included in the $250–$300 budget?",
      "why_it_matters": "Protects both designer and agency from unbounded iteration.",
      "suggested_options": ["2 rounds on selected concept", "3 rounds on selected concept", "Custom"]
    }
  ]
}
```

### 6. Final Approved Project Brief (Post-Clarification)
- **Title**: PawsPure Minimalist Combination Logo & Brand Lockups
- **Objective**: Establish a clean, trustworthy organic pet-treat identity for health-conscious urban dog owners across kraft pouch packaging and Shopify.
- **Description**: Custom combination mark balancing subtle dog/leaf geometry with clean modern typography; zero cartoon/clipart aesthetics.
- **Scope**: *In-Scope*: 2 distinct initial concepts -> refine 1 selected direction -> 4 final lockups + 1-page color/font spec sheet + 2 revision rounds. *Out-of-Scope*: Pouch packaging dieline layout, custom illustrations.
- **Deliverables**: 1x master logo suite (Horizontal, Stacked, Monochrome/Reversed, Icon-only 32px-safe) in `.ai`, `.eps`, `.svg`, and transparent `.png` + 1-page PDF Mini Spec Sheet.
- **Required Skills**: Track `logo_design` (`intermediate` >= 75); Brand Identity, Custom Vector.
- **Assets**: Agency provides brand name & tagline (`"Purely Real Rewards"`); designer builds 100% original vectors (no stock icons).
- **References**: 2 modern pet wellness competitors shared (for tone reference).
- **Deadline**: `2026-12-21T18:00:00-05:00` (`America/New_York`); Concepts due `2026-12-17`.
- **Budget**: `USD 300` fixed (`50_50` escrow).
- **Software Requirements**: `source_files_required: true`; Adobe Illustrator (`.ai` CC 2024+, all text outlined + editable copy layer).
- **Revision Policy**: 2 included rounds on chosen concept; extra rounds `USD 45/round`.
- **Acceptance Criteria**: 100% original trademark-safe vector paths, crisp legibility at `32x32px` favicon size, full CMYK + RGB color specs delivered.

---

## Test Case 4 (`TC-04`): Social Media Content Creation — Ambiguous Retainer/Sprint Email

### 1. Original Agency Message
> "Hi! Looking for a social media creator for our B2B SaaS client HireGrid. Need 10 engaging posts this month across LinkedIn and Instagram to boost awareness and demo bookings. Mix of carousels and short videos would be great. Please keep it professional yet witty. Let's start ASAP."

### 2. Extracted Information
- **Project Title (draft)**: HireGrid Monthly LinkedIn & Instagram Content Pack (10 Posts)
- **Objective**: Boost brand awareness & demo bookings for B2B SaaS client HireGrid across LinkedIn and Instagram.
- **Deliverables**: 10 posts (mix of carousels and short videos — exact split unspecified).
- **Tone**: Professional yet witty.

### 3. Missing / Unclear Information
- **Missing**: Exact split of carousels vs. short videos, whether creator must film/edit videos vs. script only, whether caption copywriting & hashtags are included, who supplies product UI screenshots/screen recordings/brand kit, budget, exact start/delivery dates, revision policy, software/handoff (Figma/Canva/CapCut), acceptance criteria.
- **Unclear**: `"this month"`, `"Mix of carousels and short videos"`, `"engaging posts"`, `"ASAP"`.

### 4. Clarification Questions
1. `[blocking]` **Deliverable Breakdown**: Out of the 10 posts, what is the exact split (e.g., 6 LinkedIn carousels + 4 short-form videos), and are you looking for full video editing/production or scripts + designed graphics only?
2. `[blocking]` **Copywriting & Scheduling Scope**: Are post captions, hooks, and hashtags included, and will you publish them or should the creator schedule them?
3. `[blocking]` **Assets & Product Access**: Will your agency supply HireGrid's brand kit, UI screenshots, and raw founder/product clips?
4. `[blocking]` **Budget & Schedule**: What is the approved budget (fixed monthly pack or per-post) and the exact batch delivery date(s)?
5. `[important]` **Software, Revisions & Approval**: Which design/handoff tool is preferred (Figma/Canva), how many revision rounds are included, and what KPIs/criteria define approval?

### 5. Expected Structured JSON Output (Zero Hallucination)
```json
{
  "meta": {
    "schema_version": "1.1.0",
    "category": "social_media_content",
    "readiness_status": "needs_clarification",
    "completeness_score": 25,
    "raw_input_text": "Hi! Looking for a social media creator for our B2B SaaS client HireGrid. Need 10 engaging posts this month across LinkedIn and Instagram to boost awareness and demo bookings. Mix of carousels and short videos would be great. Please keep it professional yet witty. Let's start ASAP."
  },
  "project_title": {
    "field_status": "confirmed",
    "source_quote": "B2B SaaS client HireGrid. Need 10 engaging posts this month across LinkedIn and Instagram",
    "unclear_reason": null,
    "value": "HireGrid Monthly LinkedIn & Instagram Content Pack (10 Posts)"
  },
  "objective": {
    "field_status": "unclear",
    "source_quote": "B2B SaaS client HireGrid... boost awareness and demo bookings",
    "unclear_reason": "Campaign goals (awareness + demo bookings) and platforms are clear, but specific ICP/job-title audience (e.g., HR leads vs Founders) is missing.",
    "value": {
      "goal": "Increase brand awareness and demo bookings for HireGrid",
      "target_audience": null,
      "channels": ["LinkedIn", "Instagram"]
    }
  },
  "description": {
    "field_status": "confirmed",
    "source_quote": "B2B SaaS client HireGrid. Need 10 engaging posts this month across LinkedIn and Instagram... professional yet witty.",
    "unclear_reason": null,
    "value": "Create 10 LinkedIn and Instagram content pieces (carousels and short videos) for B2B SaaS platform HireGrid in a sharp, professional-yet-witty tone."
  },
  "scope": {
    "field_status": "unclear",
    "source_quote": "Mix of carousels and short videos",
    "unclear_reason": "Unclear whether creator handles ideation, copywriting, graphic design, video filming/editing, and post scheduling.",
    "value": {
      "in_scope": ["Create 10 LinkedIn & Instagram posts (mix of carousels and short videos)"],
      "out_of_scope": [],
      "assumptions": []
    }
  },
  "deliverables": {
    "field_status": "unclear",
    "source_quote": "10 engaging posts... Mix of carousels and short videos",
    "unclear_reason": "Exact counts per format (carousels vs videos), slide count per carousel, video length, and export formats are missing.",
    "value": [
      { "name": "LinkedIn/IG Carousels & Short Videos", "quantity": 10, "format": null, "duration_or_size": null, "notes": "Exact split TBD" }
    ]
  },
  "required_skills": {
    "field_status": "confirmed",
    "source_quote": "social media creator for our B2B SaaS client... carousels and short videos",
    "unclear_reason": null,
    "value": {
      "primary_track": "social_media_content",
      "skill_tags": ["B2B SaaS Copywriting", "LinkedIn Carousels", "Short-Form Scripting", "Hook Engineering"],
      "minimum_difficulty_level": "intermediate",
      "require_verified_badge": true,
      "minimum_assessment_score": 75
    }
  },
  "assets": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "references": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "deadline": {
    "field_status": "unclear",
    "source_quote": "this month... Let's start ASAP",
    "unclear_reason": "No exact batch due dates or timezone specified.",
    "value": { "final_due_date": null, "timezone": null, "urgency": "rush", "milestones": [] }
  },
  "budget": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "software_requirements": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "technical_specifications": {
    "field_status": "unclear",
    "source_quote": "LinkedIn and Instagram... carousels and short videos... professional yet witty",
    "unclear_reason": "Dimensions, slide counts, video lengths, and caption requirements are missing.",
    "value": {
      "aspect_ratios": [],
      "dimensions": null,
      "resolution": null,
      "frame_rate": null,
      "color_mode": null,
      "dpi": null,
      "file_formats": [],
      "captions_or_copy_required": null,
      "brand_constraints": { "primary_colors": [], "fonts": [], "tone_of_voice": "Professional yet witty" }
    }
  },
  "revision_policy": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "acceptance_criteria": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "communication_requirements": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "clarification_questions": [
    {
      "question_id": "q_01",
      "priority": "blocking",
      "target_field": "deliverables",
      "question": "What exact split of carousels vs. short videos do you want out of the 10 posts, and should captions/hashtags be written too?",
      "why_it_matters": "Production effort differs massively between 10 static graphics vs. 5 edited videos + 5 multi-slide carousels.",
      "suggested_options": ["6 Carousels (5–7 slides) + 4 Edited Reels (30s) + Captions", "7 Carousels + 3 Video Scripts", "Custom split"]
    },
    {
      "question_id": "q_02",
      "priority": "blocking",
      "target_field": "assets",
      "question": "Will your agency provide HireGrid's brand kit, product UI screen recordings, and talking-head clips?",
      "why_it_matters": "Creator cannot build authentic B2B SaaS demos or stay on-brand without product footage/UI assets.",
      "suggested_options": ["Brand kit + UI clips provided", "Brand kit only (use stock/screen mockups)", "Custom"]
    },
    {
      "question_id": "q_03",
      "priority": "blocking",
      "target_field": "budget",
      "question": "What is the approved budget and currency for this 10-post batch?",
      "why_it_matters": "Matches the right verified tier before work begins.",
      "suggested_options": []
    },
    {
      "question_id": "q_04",
      "priority": "blocking",
      "target_field": "deadline.final_due_date",
      "question": "What exact calendar date(s) and timezone do you expect Batch 1 and Batch 2 delivered?",
      "why_it_matters": "Replaces 'this month / ASAP' with clear sprint checkpoints.",
      "suggested_options": []
    }
  ]
}
```

### 6. Final Approved Project Brief (Post-Clarification)
- **Title**: HireGrid December B2B Content Batch (6 LinkedIn Carousels + 4 Reels)
- **Objective**: Generate organic reach and demo-page clicks among Startup Founders and Talent Ops Leads (50–250 employee SaaS firms) on LinkedIn & Instagram.
- **Description**: Produce 6 data-backed LinkedIn carousels and 4 punchy product-demo/POV Reels with platform-native hooks and demo CTAs in HireGrid's sharp, witty voice.
- **Scope**: *In-Scope*: Topic calendar, hooks/captions/hashtags, 6 carousel PDFs/PNGs, 4 edited product Reels (30–40s), 2 revision rounds. *Out-of-Scope*: Live filming, community comment replies, scheduling in Buffer.
- **Deliverables**: 6x LinkedIn Carousels (5–7 slides each, `1080x1350px` PDF + PNGs), 4x Vertical Reels (`1080x1920px` MP4), 1x Copy Sheet (`.md`/Google Doc).
- **Required Skills**: Track `social_media_content` (`intermediate` >= 75); B2B SaaS Copywriting, LinkedIn Carousels, Short-Form Storytelling.
- **Assets**: Agency provides HireGrid Figma brand kit + 8 raw Loom UI walkthroughs (ready today); royalty-free music only.
- **References**: 3 SaaS LinkedIn accounts to emulate; list of banned buzzwords provided.
- **Deadline**: `2026-12-26T18:00:00Z` (`UTC`); Content Calendar due `2026-12-16`, Batch 1 (5 posts) `2026-12-20`.
- **Budget**: `USD 650` fixed (`milestone_based`: 50% on Batch 1, 50% on Batch 2).
- **Software Requirements**: `source_files_required: true`; Figma for carousel templates + final MP4 exports for Reels.
- **Revision Policy**: 1 round on content calendar + 2 rounds on final creative; extra rounds `USD 40/asset`.
- **Acceptance Criteria**: Zero corporate buzzwords, distinct LinkedIn vs. IG captions, crisp mobile typography, and valid UTM demo CTA on every post.

---

## Test Case 5 (`TC-05`): Multi-Disciplinary Rush Launch — Partial Details Provided (Partial Extraction Precision Test)

### 1. Original Agency Message
> "Urgent drop for KicksLab sneaker launch on Dec 22 (IST). Need 2x 20-sec hype teaser edits (9:16 MP4) and 4x Instagram story promo graphics (1080x1920 PNG). Total budget is INR 22,000 fixed. Must use Premiere Pro and Figma so our in-house team can tweak templates later. Raw sneaker B-roll + brand fonts are in our Drive ready to go. Need someone Agency-Ready."

### 2. Extracted Information (Strong Partial Match!)
- **Project Title**: KicksLab Sneaker Launch Teaser Reels (2x) & IG Story Graphics (4x)
- **Category**: `multi_disciplinary` (`video_editing` + `graphic_design`)
- **Deliverables**: 2x `20s` `9:16` `MP4` teaser edits + 4x `1080x1920` `PNG` IG story graphics (**Confirmed!**)
- **Budget**: `INR 22,000` fixed (**Confirmed!**)
- **Software Requirements**: Premiere Pro + Figma source files required (`source_files_required: true`) (**Confirmed!**)
- **Assets**: Raw sneaker B-roll + brand fonts in agency Drive (`ready`) — *music/SFX licensing still TBD*
- **Required Skills**: Agency-Ready (`intermediate` >= 75 verified badge)
- **Deadline (Partial/Unclear)**: `"launch on Dec 22 (IST)"` — launch date is known (`2026-12-22`, `Asia/Kolkata`), but freelancer delivery cutoff (surely before launch!) is unstated!

### 3. Missing / Unclear Information (Testing No-Hallucination Discipline!)
- **Missing**: Objective/target audience & CTA (waitlist vs. direct shop?), revision rounds & extra-round policy, music licensing responsibility for the hype teaser edits, acceptance criteria, references/style examples.
- **Unclear**: `"launch on Dec 22 (IST)"` gives launch day, not when final files are due for upload/ad approval (e.g., Dec 20 or Dec 21).

### 4. Clarification Questions
1. `[blocking]` **Actual Delivery Cutoff**: Since the sneaker launch is on `Dec 22 (IST)`, what exact date and time do you need final files delivered to your team (e.g., Dec 20 at 6:00 PM IST)?
2. `[blocking]` **Music Licensing & Captions**: Should the 20s teaser edits include burned-in text/captions, and who covers music licensing (royalty-free vs. agency-provided track)?
3. `[important]` **Objective & CTA**: What exact headline/CTA (e.g., *"Drop Dec 22 — Set Reminder"* vs *"Shop Early Access"*) should appear on the 4 story graphics and video end-cards?
4. `[important]` **Revision Policy & Sign-off**: How many revision rounds are included in the `INR 22,000` fixed budget, and what defines final acceptance?

### 5. Expected Structured JSON Output (Zero Hallucination)
```json
{
  "meta": {
    "schema_version": "1.1.0",
    "category": "multi_disciplinary",
    "readiness_status": "needs_clarification",
    "completeness_score": 68,
    "raw_input_text": "Urgent drop for KicksLab sneaker launch on Dec 22 (IST). Need 2x 20-sec hype teaser edits (9:16 MP4) and 4x Instagram story promo graphics (1080x1920 PNG). Total budget is INR 22,000 fixed. Must use Premiere Pro and Figma so our in-house team can tweak templates later. Raw sneaker B-roll + brand fonts are in our Drive ready to go. Need someone Agency-Ready."
  },
  "project_title": {
    "field_status": "confirmed",
    "source_quote": "KicksLab sneaker launch... 2x 20-sec hype teaser edits... and 4x Instagram story promo graphics",
    "unclear_reason": null,
    "value": "KicksLab Sneaker Launch Teaser Edits (2x) & IG Story Graphics (4x)"
  },
  "objective": {
    "field_status": "unclear",
    "source_quote": "Urgent drop for KicksLab sneaker launch",
    "unclear_reason": "Launch campaign context is stated, but specific conversion CTA (waitlist vs purchase) and target audience are missing.",
    "value": {
      "goal": "Build launch hype for KicksLab sneaker drop",
      "target_audience": null,
      "channels": ["Instagram Stories", "Instagram Reels"]
    }
  },
  "description": {
    "field_status": "confirmed",
    "source_quote": "Urgent drop for KicksLab sneaker launch on Dec 22 (IST). Need 2x 20-sec hype teaser edits (9:16 MP4) and 4x Instagram story promo graphics (1080x1920 PNG).",
    "unclear_reason": null,
    "value": "Produce 2 high-energy 20-second vertical teaser videos and 4 Instagram Story promo graphics for the KicksLab sneaker launch, with editable Premiere Pro and Figma handoff for in-house reuse."
  },
  "scope": {
    "field_status": "confirmed",
    "source_quote": "2x 20-sec hype teaser edits (9:16 MP4) and 4x Instagram story promo graphics (1080x1920 PNG)... Premiere Pro and Figma so our in-house team can tweak templates later.",
    "unclear_reason": null,
    "value": {
      "in_scope": [
        "Edit 2x 20-second vertical teaser videos from raw B-roll",
        "Design 4x Instagram Story promo graphics",
        "Deliver editable Premiere Pro & Figma source templates"
      ],
      "out_of_scope": [],
      "assumptions": []
    }
  },
  "deliverables": {
    "field_status": "confirmed",
    "source_quote": "2x 20-sec hype teaser edits (9:16 MP4) and 4x Instagram story promo graphics (1080x1920 PNG)",
    "unclear_reason": null,
    "value": [
      { "name": "Hype Teaser Video Edit", "quantity": 2, "format": "MP4", "duration_or_size": "20s, 9:16", "notes": null },
      { "name": "Instagram Story Promo Graphic", "quantity": 4, "format": "PNG", "duration_or_size": "1080x1920px", "notes": null }
    ]
  },
  "required_skills": {
    "field_status": "confirmed",
    "source_quote": "Need someone Agency-Ready",
    "unclear_reason": null,
    "value": {
      "primary_track": "video_editing",
      "skill_tags": ["Premiere Pro", "Hype/Retention Editing", "Figma", "Instagram Story Design"],
      "minimum_difficulty_level": "intermediate",
      "require_verified_badge": true,
      "minimum_assessment_score": 75
    }
  },
  "assets": {
    "field_status": "unclear",
    "source_quote": "Raw sneaker B-roll + brand fonts are in our Drive ready to go.",
    "unclear_reason": "B-roll and fonts are confirmed ready, but copy/CTA text and music/SFX licensing responsibility are unstated.",
    "value": {
      "client_provided": [
        { "name": "Raw sneaker B-roll footage", "status": "ready", "availability_date": "Immediate" },
        { "name": "Brand font files", "status": "ready", "availability_date": "Immediate" }
      ],
      "freelancer_to_source": [],
      "licensing_responsibility": "tbd"
    }
  },
  "references": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "deadline": {
    "field_status": "unclear",
    "source_quote": "launch on Dec 22 (IST)",
    "unclear_reason": "Launch date (Dec 22 IST) is given, but pre-launch asset delivery cutoff date/time is not stated.",
    "value": {
      "final_due_date": null,
      "timezone": "Asia/Kolkata",
      "urgency": "rush",
      "milestones": [{ "title": "Campaign Launch Day", "due_date": "2026-12-22", "deliverable_refs": [] }]
    }
  },
  "budget": {
    "field_status": "confirmed",
    "source_quote": "Total budget is INR 22,000 fixed.",
    "unclear_reason": null,
    "value": {
      "pricing_model": "fixed",
      "currency": "INR",
      "amount_min": 22000,
      "amount_max": null,
      "payment_schedule": "tbd"
    }
  },
  "software_requirements": {
    "field_status": "confirmed",
    "source_quote": "Must use Premiere Pro and Figma so our in-house team can tweak templates later.",
    "unclear_reason": null,
    "value": {
      "source_files_required": true,
      "required_tools": ["Adobe Premiere Pro", "Figma"],
      "version_or_plugin_notes": "Must be cleanly layered/templatized for in-house edits",
      "handoff_format": ".prproj + Figma edit link"
    }
  },
  "technical_specifications": {
    "field_status": "unclear",
    "source_quote": "9:16 MP4... 1080x1920 PNG",
    "unclear_reason": "Aspect ratios and file formats are confirmed, but frame rate, codec, and text/caption overlay specs are missing.",
    "value": {
      "aspect_ratios": ["9:16"],
      "dimensions": "1080x1920",
      "resolution": "1080x1920",
      "frame_rate": null,
      "color_mode": "sRGB",
      "dpi": null,
      "file_formats": ["MP4", "PNG"],
      "captions_or_copy_required": null,
      "brand_constraints": null
    }
  },
  "revision_policy": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "acceptance_criteria": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": []
  },
  "communication_requirements": {
    "field_status": "missing",
    "source_quote": null,
    "unclear_reason": null,
    "value": null
  },
  "clarification_questions": [
    {
      "question_id": "q_01",
      "priority": "blocking",
      "target_field": "deadline.final_due_date",
      "question": "Since launch is Dec 22 IST, what exact date and time are final deliverables due to your team?",
      "why_it_matters": "Creative teams need assets 24–48h before launch for ad review and scheduling.",
      "suggested_options": ["2026-12-20 18:00 IST", "2026-12-21 12:00 IST", "Custom date/time"]
    },
    {
      "question_id": "q_02",
      "priority": "blocking",
      "target_field": "assets.licensing_responsibility",
      "question": "Should the 20s teaser edits use royalty-free hype music/SFX, or will your team supply licensed audio tracks?",
      "why_it_matters": "Prevents Instagram copyright takedowns on launch day.",
      "suggested_options": ["Creator uses royalty-free/Epidemic track", "Agency provides licensed audio", "Custom"]
    },
    {
      "question_id": "q_03",
      "priority": "important",
      "target_field": "objective",
      "question": "What exact headline/CTA and price/drop time text should go on the 4 IG Stories and video end-cards?",
      "why_it_matters": "Ensures accurate launch copy without placeholder text.",
      "suggested_options": []
    },
    {
      "question_id": "q_04",
      "priority": "important",
      "target_field": "revision_policy",
      "question": "How many revision rounds are included in INR 22,000, and what checks must pass for final sign-off?",
      "why_it_matters": "Sets clear expectations during a rush turnaround.",
      "suggested_options": ["2 fast rounds included", "1 round included", "Custom"]
    }
  ]
}
```

### 6. Final Approved Project Brief (Post-Clarification)
- **Title**: KicksLab Sneaker Launch Teaser Edits (2x) & IG Story Graphics (4x)
- **Objective**: Drive early-access waitlist link taps among Indian streetwear/sneaker buyers aged 18–30 ahead of the Dec 22 drop.
- **Description**: Fast-paced sound-synced 20s teaser edits and bold 4-frame IG Story countdown/product promo pack using KicksLab's raw studio B-roll, handed off as clean Premiere & Figma templates.
- **Scope**: *In-Scope*: 2x 20s 9:16 edits (`1080x1920`, `30fps`, `H.264`), 4x Story PNGs, clean Premiere + Figma templates, 2 rush revision rounds. *Out-of-Scope*: 3D sneaker renders, media buying.
- **Deliverables**: 2x `MP4` (20s, `1080x1920`, 30fps), 4x `PNG` (`1080x1920`), 1x packaged `.prproj`, 1x Figma template file.
- **Required Skills**: `video_editing` + `graphic_design` (`intermediate` Agency-Ready >= 75 badge).
- **Assets**: Agency provides Drive folder (4K B-roll, fonts, logos, drop copy) + 2 licensed hip-hop/electronic tracks (ready now).
- **References**: KicksLab previous drop reel URL.
- **Deadline**: `2026-12-20T18:00:00+05:30` (`Asia/Kolkata`) — 48h prior to Dec 22 launch.
- **Budget**: `INR 22,000` fixed (`50_50` escrow).
- **Software Requirements**: `source_files_required: true`; Adobe Premiere Pro (no paid third-party plugins) + Figma (auto-layout components).
- **Revision Policy**: 2 fast rounds included (6h agency feedback SLA); extra rounds `INR 2,000/round`.
- **Acceptance Criteria**: Templates open cleanly with zero missing links/plugins; all text sits inside IG Story safe zones; videos export at `1080x1920` `30fps` H.264 with clean `-14 LUFS` audio.
