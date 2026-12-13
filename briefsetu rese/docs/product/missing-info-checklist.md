# BRIEFSETU — Missing Information Detection Checklist (AI & Frontend Rules)

**Purpose**: Give BRIEFSETU's AI Developer deterministic rules for flagging `missing` vs. `unclear` fields when parsing raw agency instructions, and give the Frontend Developer exact checklist prompts for the pre-publish readiness gate.

---

## 1. Universal Gap Triggers (Applies to All Tracks)

| Check ID | Target Field | Trigger Condition (`missing` or `unclear`) | Severity | Auto-Generated Question Template |
| :--- | :--- | :--- | :--- | :--- |
| `GAP-01` | `deliverables` | No concrete item count, or vague noun (`"some assets"`, `"a few edits"`, `"social posts"`) | `blocking` | *"How many exact deliverables do you need, and in what final file formats?"* |
| `GAP-02` | `deadline.final_due_date` | Relative or subjective timing (`"ASAP"`, `"soon"`, `"next week"`, `"end of month"`) or absent | `blocking` | *"What exact calendar date and timezone is the final delivery due?"* |
| `GAP-03` | `budget` | No numeric figure/range, or `"competitive"`, `"TBD"`, `"depends on experience"` | `blocking` | *"What is your approved budget range (or hourly rate) and currency for this scope?"* |
| `GAP-04` | `scope.in_scope` | Action verbs without boundaries (`"handle our marketing"`, `"revamp visuals"`) | `blocking` | *"Which specific tasks are included in this phase, and what should explicitly be excluded?"* |
| `GAP-05` | `assets.client_provided` | Unclear who supplies raw footage, brand kit, fonts, product photos, or copy | `blocking` | *"Which raw assets (footage, logos, fonts, copy) will your agency provide, and when will they be shared?"* |
| `GAP-06` | `software_requirements` | Mentions "editable files" or "hand off project" without naming software/version, OR unclear if source files are needed | `blocking` (when source files needed) | *"Do you require editable source files, and which specific software/version (e.g., Premiere Pro 2024, Figma, Illustrator) must be used?"* |
| `GAP-07` | `assets.licensing_responsibility` | Mentions stock footage, music, or paid fonts without stating who pays for licenses | `important` | *"If paid stock assets, music, or fonts are needed, will the agency cover licensing or should the freelancer use royalty-free only?"* |
| `GAP-08` | `objective` | Missing campaign goal or target audience (`"make a cool video"`) | `important` | *"What is the main campaign goal (e.g., paid ad conversion, organic awareness) and who is the target audience?"* |
| `GAP-09` | `description` | Zero product/brand context provided beyond a 1-line command | `important` | *"Can you share 2–3 sentences describing the brand, product, and tone for this project?"* |
| `GAP-10` | `revision_policy` | Number of included revision rounds not specified | `important` | *"How many rounds of revisions are included in this budget, and how are extra rounds billed?"* |
| `GAP-11` | `acceptance_criteria` | Subjective quality words only (`"modern"`, `"clean"`, `"viral"`, `"pop"`) with no sign-off rule | `important` | *"What specific conditions must the final files meet for your team to approve and sign off?"* |
| `GAP-12` | `references` | Subjective style request without at least 1 visual/link reference | `nice_to_have` | *"Can you share 1–3 reference links or examples of styles you want to emulate (or avoid)?"* |
| `GAP-13` | `scope.out_of_scope` | Not stated (optional, but recommended on fixed-price briefs) | `nice_to_have` | *"Are there adjacent deliverables (e.g., raw project files, copywriting, thumbnail variants) that are out of scope?"* |

---

## 2. Track-Specific Technical Gap Checks

### A. Video Editing (`category = "video_editing"`)
- [ ] **Aspect ratio(s)**: `9:16`, `16:9`, `1:1`, `4:5` (Blocking if missing)
- [ ] **Exact runtime / duration target**: e.g., `15–30s`, `8–10 mins` (Blocking if missing)
- [ ] **Raw footage volume & format**: e.g., `45 mins of 4K ProRes` vs. `10 iPhone clips` (Important — drives edit time & pricing)
- [ ] **Captions / Subtitles**: Burned-in stylized captions vs. `.srt` vs. none (Blocking for short-form)
- [ ] **Audio / Music / Voiceover**: Provided by agency or sourced by editor? (Blocking)
- [ ] **Project file handoff**: Final MP4 only, or Premiere/Resolve/After Effects project files included? (Important)

### B. Graphic Design (`category = "graphic_design"`)
- [ ] **Exact dimensions & unit**: Pixels (`1080x1350px`) for digital or `mm/in` for print (Blocking)
- [ ] **Color mode & DPI**: `RGB @ 72/150 DPI` (web) vs. `CMYK @ 300 DPI + bleed` (print) (Blocking)
- [ ] **Copy / Text readiness**: Final copy provided by agency vs. placeholder/AI copywriting? (Blocking)
- [ ] **Editable source files**: Figma, Illustrator (`.ai`), Photoshop (`.psd`), or Canva link required? (Important)
- [ ] **Brand kit availability**: Hex codes, typography files, logo pack ready? (Blocking)

### C. Logo Design (`category = "logo_design"`)
- [ ] **Logo type preference**: Wordmark, lettermark, pictorial mark, abstract, or combination mark (Important)
- [ ] **Concept count vs. final count**: How many initial directions (e.g., 3 concepts -> refine 1)? (Blocking)
- [ ] **Required color/layout lockups**: Primary horizontal, stacked, icon-only, monochrome/reversed (Blocking)
- [ ] **Vector & raster deliverables**: `.svg`, `.ai`, `.eps`, `.pdf`, transparent `.png` (Blocking)
- [ ] **IP & usage scope**: Full commercial transfer + trademark-safe original vector (no stock icons)? (Important)

### D. Social Media Content Creation (`category = "social_media_content"`)
- [ ] **Target platforms**: Instagram, TikTok, LinkedIn, YouTube Shorts, X (Blocking)
- [ ] **Deliverable mix**: Exact count of Reels vs. Carousels vs. Static posts (Blocking)
- [ ] **Copywriting & hashtags**: Included in scope, or visuals-only? (Blocking)
- [ ] **Content pillar / funnel stage**: Awareness, product education, UGC/testimonial, conversion CTA (Important)
- [ ] **Scheduling vs. asset delivery**: Delivering files in Drive/Figma, or scheduling inside Meta/Buffer? (Important)
