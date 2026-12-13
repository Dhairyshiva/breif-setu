# BRIEFSETU — Skill Assessment Templates & Evaluation Rubrics (v1.1.0)

**Platform**: BRIEFSETU  
**Target Consumers**: AI Developer (automated & assisted grading, feedback generation), Backend Developer (assessment database, submission & badge persistence), Frontend Developer (difficulty selector, task prompt UI, upload flow, scorecard view).  
**Seed Database**: [skill-assessment-database.json](./skill-assessment-database.json) (12 ready-to-seed assessments across 4 tracks × 3 difficulty levels)  
**Evaluation Output Schema**: [skill-assessment-rubric.schema.json](./skill-assessment-rubric.schema.json)

---

## Difficulty Levels & Passing Thresholds (BRIEFSETU Tier System)

| Difficulty Level | Target Candidate | Passing Threshold | Critical Dimension Floor | Platform Unlock |
| :--- | :--- | :---: | :---: | :--- |
| **Level 1 — Beginner** (`beginner`) | Early-career / students building agency discipline | **>= 70 / 100** | >= 60% per critical dimension | Starter tasks, guided community briefs |
| **Level 2 — Intermediate / Agency-Ready** (`intermediate`) | Core freelance talent ready for real client delivery | **>= 75 / 100** | >= 60% per critical dimension | Standard BRIEFSETU agency briefs + Verified Track Badge |
| **Level 3 — Senior / Lead** (`senior`) | Independent specialists & fractional leads | **>= 85 / 100** | >= 70% per critical dimension | High-budget retainers, rush briefs, multi-asset campaigns |

> **Result Classification**:
> - **Pass (Tier Achieved)**: `overall_score >= passing_threshold` **AND** zero critical dimensions below floor.
> - **Developing (`60–74` on Intermediate)**: Actionable gap feedback + 14-day retake cooldown.
> - **Not Ready (`< 60`)**: Specific remediation checklist + community practice prompt recommendation.

---

## Detailed Agency-Ready (Level 2 Core) Rubrics by Track

- **Assessment ID**: `ASSESS-VE-MID-01`
- **Skill Level**: **Mid-Level (Agency-Ready Short-Form Editor)**
- **Time Box**: 90 minutes (practical) + 10 minutes (3 short technical questions)
- **Test Objective**: Verify whether the candidate can transform raw talking-head and B-roll footage into a conversion-focused 9:16 short-form video adhering strictly to agency pacing, audio mixing, caption readability, and export specifications.

### Practical Task & Diagnostic Questions
**Practical Task (85 pts)**:
> You are given a simulated agency asset pack for *"PulseHydrate"* (an electrolyte drink brand):
> - 1x 90-second raw founder talking-head clip (`16:9`, 4K, ungraded, includes mistakes/pauses)
> - 4x raw product B-roll clips (pouring, gym workout, bottle close-up)
> - 1x brand kit note (`#FF5A36` accent, Inter Bold font, safe-zone overlay guide)
> - 1x royalty-free upbeat track
>
> **Your Brief**: Edit a **25–30 second 9:16 vertical ad** targeting Gen-Z runners. Start with a 2.5-second visual + audio pattern-interrupt hook, tighten pacing by cutting dead air, integrate at least 3 B-roll cutaways, add accurate high-contrast captions inside Instagram/TikTok safe zones, balance voice vs. music levels, and export according to spec.

**Diagnostic Questions (15 pts — 5 pts each, short written response)**:
1. *Audio Mix*: Your founder voiceover peaks at -2 dB in one sentence and drops to -22 dB in the next while background music sits at -6 dB. What exact LUFS/dB targets and processing chain do you apply?
2. *Safe Zones*: Why must captions and lower-thirds stay above the bottom 20% and away from the right 15% on 9:16 Reels/TikTok exports?
3. *Brief Gap Handling*: If an agency sends raw footage without stating target aspect ratio or caption style, what 3 questions do you ask before cutting?

### Expected Output
1. `PulseHydrate_Ad_9x16_Final.mp4` — `1080x1920`, `30fps` (or `60fps` matching source), `H.264`, AAC `48kHz`, runtime `25–30s`.
2. Screenshot of timeline showing labeled tracks (A-roll, B-roll, SFX/Music, Captions).
3. Written answers to the 3 diagnostic questions (150–250 words total).

### Evaluation Rubric & Scoring Criteria (100 Points)

| Dimension | Weight | Critical? | 0–40% (Poor) | 41–74% (Developing) | 75–89% (Agency-Ready) | 90–100% (Exceptional) |
| :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| **1. Hook & Narrative Pacing** | 25 pts | Yes | Slow start (>4s before hook), awkward pauses left in, no clear CTA | Hook present but flat; uneven rhythm or abrupt jump cuts | Strong 0–3s hook, tight J/L cuts, clean 25–30s arc ending on clear CTA | Seamless retention rhythm, purposeful B-roll beats, zero dead air |
| **2. Captioning & Safe-Zone Compliance** | 20 pts | Yes | Missing captions, typos, or covered by Reels/TikTok UI icons | Captions legible but occasional sync drift or minor safe-zone overlap | Word-synced, typo-free captions in `#FF5A36`/high contrast, 100% inside safe zones | Dynamic emphasis on key words without clutter; crisp brand hierarchy |
| **3. Audio Mixing & Sound Design** | 20 pts | Yes | Clipping audio, music drowns voice, harsh level jumps | Voice intelligible but inconsistent loudness or abrupt music end | Clean dialogue (-14 to -16 LUFS integrated), ducked music (-24 to -28 dB), smooth transitions | Broadcast-clean EQ/compression + subtle risers/whooshes enhancing cuts |
| **4. Visual Polish & Technical Export** | 20 pts | Yes | Wrong aspect ratio, black bars, stretched video, or >32s runtime | Correct 9:16 ratio but mismatched exposure/color or minor compression artifacts | Exact `1080x1920` H.264 MP4, consistent exposure/color match, crisp B-roll scaling | Cohesive brand grade, subtle motion/keyframing, clean timeline organization |
| **5. Diagnostic Technical & Brief Judgment** | 15 pts | No | Vague or incorrect answers; misses audio/safe-zone fundamentals | Partially accurate audio/UI awareness; generic brief questions | Accurate LUFS/dB target, exact UI safe-zone reasoning, sharp clarifying questions | Production-grade workflow mindset (proxy, loudness normalization, pre-edit checklist) |

### Passing Threshold
- **Minimum Overall**: **75 / 100**
- **Mandatory Floors**: Hook & Pacing >= 15/25, Captions & Safe Zones >= 12/20, Audio Mixing >= 12/20, Visual & Export >= 12/20.

---

## Track 2: Graphic Design — Campaign Carousel & Print/Digital Ad Adaptation

- **Assessment ID**: `ASSESS-GD-MID-01`
- **Skill Level**: **Mid-Level (Agency Campaign & Brand Designer)**
- **Time Box**: 90 minutes (practical) + 10 minutes (2 technical prepress/file questions)
- **Test Objective**: Verify typography hierarchy, grid discipline, brand consistency, and ability to deliver production-ready digital AND print-safe assets from a structured agency brief.

### Practical Task & Diagnostic Questions
**Practical Task (85 pts)**:
> You are designing launch campaign assets for *"Kanso Desk"* (minimalist ergonomic desk organizer):
> - Brand palette: Charcoal `#1E2022`, Warm Sand `#F4EFE6`, Terracotta `#D95D39`
> - Brand fonts: Plus Jakarta Sans (Headings), Inter (Body)
> - Provided copy: 4 short headline/subhead pairs + 1 CTA (`"Declutter in 60 seconds"`) + product cutout PNG
>
> **Deliverables to produce**:
> 1. **3-Slide Instagram Educational Carousel** (`1080x1350px`, RGB): Slide 1 = Hook cover, Slide 2 = 3 product benefits with icon/callout layout, Slide 3 = Offer + CTA.
> 2. **A5 Print Flyer Adaptation** (`148mm x 210mm` + `3mm` bleed, CMYK-ready layout): Same campaign adapted cleanly to vertical print proportions without squishing elements.

**Diagnostic Questions (15 pts — 7.5 pts each)**:
1. *Print Prepress*: What happens visually and structurally if you send an RGB `72 DPI` file with no bleed to a commercial offset printer, and how do you convert/package it properly?
2. *Hierarchy*: When a client asks to *"make the logo bigger and add 3 more badges"*, how do you preserve visual hierarchy while addressing their business concern?

### Expected Output
1. `Kanso_Carousel_01.png`, `Kanso_Carousel_02.png`, `Kanso_Carousel_03.png` (`1080x1350px`, sRGB).
2. `Kanso_Flyer_A5_PrintReady.pdf` (`154x216mm` total canvas including 3mm bleed, crop marks visible).
3. Editable source link/file (Figma link or `.ai`/`.psd` layer screenshot showing named layers).
4. Written responses to the 2 diagnostic questions.

### Evaluation Rubric & Scoring Criteria (100 Points)

| Dimension | Weight | Critical? | 0–40% (Poor) | 41–74% (Developing) | 75–89% (Agency-Ready) | 90–100% (Exceptional) |
| :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| **1. Visual Hierarchy & Typography** | 25 pts | Yes | Weak contrast, >3 unapproved fonts, cramped text, unclear focal point | Readable text but inconsistent spacing or competing focal elements | Clear 3-level hierarchy (headline/body/CTA), balanced whitespace, crisp alignment | Editorial-grade grid rhythm, intentional negative space, effortless scannability |
| **2. Brand & Brief Adherence** | 20 pts | Yes | Ignores brand hex codes, alters product proportions, misses required copy | Minor palette drift or missing secondary CTA detail | Exact hex palette, accurate copy, clean product integration across all 4 frames | Elevates brand feel ("minimalist/ergonomic") while staying 100% on-brand |
| **3. Cross-Format Adaptation (Digital -> Print)** | 20 pts | Yes | Copy-pastes 4:5 carousel onto A5 leaving awkward bars or stretched layout | Reflowed layout but unbalanced margins or crowded bottom | Purposeful layout reflow from 1080x1350 to A5 keeping visual continuity | Both formats feel native to their medium while clearly belonging to one campaign |
| **4. Production & Export Hygiene** | 20 pts | Yes | Wrong dimensions, low-res pixelated cutouts, missing bleed on print PDF, messy layers | Correct px size but missing bleed/crop marks or ungrouped unnamed layers | Exact `1080x1350` PNGs + A5 PDF with `3mm` bleed/crop marks + organized named layers | Print-shop-ready PDF/X standard + reusable Figma/layer components |
| **5. Prepress & Client Judgment** | 15 pts | No | Does not understand RGB vs. CMYK, DPI, or bleed | Mentions CMYK/300 DPI but misses bleed or client communication strategy | Accurately explains CMYK/300 DPI/bleed failure modes & constructive design rationale | Senior-level articulation balancing client conversion goals with layout integrity |

### Passing Threshold
- **Minimum Overall**: **75 / 100**
- **Mandatory Floors**: Hierarchy & Typography >= 15/25, Brand Adherence >= 12/20, Cross-Format Adaptation >= 12/20, Production Hygiene >= 12/20.

---

## Track 3: Logo Design — Scalable Identity & Multi-Lockup Delivery

- **Assessment ID**: `ASSESS-LD-MID-01`
- **Skill Level**: **Mid-Level (Brand Identity Designer)**
- **Time Box**: 120 minutes (practical) + 10 minutes (2 vector/IP questions)
- **Test Objective**: Verify original conceptual thinking (zero stock-icon tracing), optical geometry, scalability down to favicon size, and agency-standard vector delivery across color/layout lockups.

### Practical Task & Diagnostic Questions
**Practical Task (85 pts)**:
> **Client Brief**: *"Northstar Coldbrew"* — a specialty canned cold-brew coffee brand for remote creative workers.
> - Brand personality: Crisp, modern, reliable, slightly playful — *not* rustic/vintage hipster.
> - Target usage: 330ml aluminum can, 32x32px website favicon, embroidered cap, and dark-mode app header.
>
> **Deliverables to produce**:
> 1. **1 Primary Logo Concept** (Combination mark: custom geometric/abstract symbol + customized wordmark) presented in:
>    - Full Color Lockup (Horizontal)
>    - Stacked Lockup
>    - Monochrome Black (on light) & Reversed White (on dark)
>    - Icon-Only / 32x32px Favicon Stress Test preview
> 2. **1-Page Mini Spec Sheet** showing color hex/Pantone-style values, typography choice, and minimum clear-space rule.

**Diagnostic Questions (15 pts — 7.5 pts each)**:
1. *Scalability*: Why do hairline strokes, gradients, and drop shadows fail in real brand logo deliverables, and how do you handle shading/depth cleanly?
2. *Originality & IP*: What makes a logo trademark-safe vs. risky when a freelancer uses pre-made vector icon packs?

### Expected Output
1. `Northstar_Logo_Presentation.pdf` (includes all 4 lockups + 32px favicon test + mini spec sheet).
2. `Northstar_Primary_Color.svg` and `Northstar_Icon_Mono.svg` (true vector paths, outlined strokes/fonts).
3. Written answers to the 2 diagnostic questions.

### Evaluation Rubric & Scoring Criteria (100 Points)

| Dimension | Weight | Critical? | 0–40% (Poor) | 41–74% (Developing) | 75–89% (Agency-Ready) | 90–100% (Exceptional) |
| :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| **1. Concept Originality & Brand Fit** | 25 pts | Yes | Generic coffee bean/cup clip-art, mismatched vintage style, or cliché template | Relevant idea but predictable execution or weak personality match | Original, memorable symbol + wordmark aligned to "crisp, modern, remote creative" | Distinct ownable mark with clever dual meaning / strong recall |
| **2. Scalability & Optical Balance** | 25 pts | Yes | Breaks below 64px, thin lines vanish, uneven kerning or unbalanced symbol weight | Readable at medium size; minor kerning flaws or detail muddiness at 32px | Crisp at 32x32px AND large format; clean optical spacing and balanced proportions | Flawless optical kerning, custom letterform tweaks, tested across light/dark/small |
| **3. Vector Craft & File Delivery** | 20 pts | Yes | Raster-only PNGs, unoutlined live text in SVG, stray anchor points, unexpanded strokes | Vector SVG provided but unexpanded strokes or missing mono/reversed variants | True clean `.svg` paths, outlined strokes/type, all 4 lockups + mono/reversed included | Minimal anchor points, Boolean-clean compound paths, agency-ready naming |
| **4. System Thinking & Mini Spec Sheet** | 15 pts | No | No spec sheet or arbitrary unrepeatable colors/spacing | Basic hex codes listed; missing clear-space or usage guidance | Clear-space rule, hex palette, font credits, and favicon stress test included | Cohesive presentation showing real packaging/UI context cleanly |
| **5. IP & Production Knowledge** | 15 pts | No | Defends using Canva/stock icons or raster effects in master logos | Understands vector vs. raster but vague on trademark or embroidery limits | Clearly explains outlined vector necessity, flat-color reproduction, and original IP rules | Thorough production literacy (embroidery stitch limits, screenprint, trademark risk) |

### Passing Threshold
- **Minimum Overall**: **75 / 100**
- **Mandatory Floors**: Concept & Brand Fit >= 15/25, Scalability & Balance >= 15/25, Vector Craft >= 12/20.

---

## Track 4: Social Media Content Creation — Strategy, Hook Copy & Multi-Format Execution

- **Assessment ID**: `ASSESS-SM-MID-01`
- **Skill Level**: **Mid-Level (Agency Social Content Creator)**
- **Time Box**: 90 minutes
- **Test Objective**: Verify ability to translate an agency campaign goal into platform-native hooks, retention-oriented content structure, conversion copy, and cohesive visual execution (rather than generic "motivational" filler).

### Practical Task & Diagnostic Questions
**Practical Task (85 pts)**:
> **Agency Client**: *"LoopNote"* — an AI meeting notes app for busy product managers.  
> **Campaign Goal**: Drive free-trial signups from LinkedIn & Instagram Reels.  
> **Tone**: Sharp, empathetic, zero corporate buzzwords ("synergy", "revolutionary").
>
> **Deliverables to produce**:
> 1. **1 Short-Form Video Script + Storyboard (30–40s Reel / TikTok)**:
>    - Exact spoken + on-screen hook (first 3 seconds)
>    - Shot-by-shot visual cues + pacing timestamps
>    - Clear CTA tied to free trial
> 2. **1 LinkedIn Carousel Outline + Designed Cover & Slide 2 (`1080x1350px`)**:
>    - 5-slide outline solving a specific PM pain point (e.g., *"Why action items die in 60-minute Zoom calls"*)
>    - Visual mockups for Slide 1 (Cover) and Slide 2
> 3. **Platform-Tailored Captions & Hashtags**:
>    - 1 Instagram caption + 5–8 niche hashtags
>    - 1 LinkedIn post copy (with scroll-stopping 2-line preview hook before `"see more"`)

**Diagnostic Questions (15 pts — 5 pts each)**:
1. *Platform Adaptation*: Why shouldn't an agency cross-post the exact same caption and visual pacing verbatim from Instagram Reels to LinkedIn?
2. *Metric Alignment*: If the brief's goal is **free-trial signups** (not vanity reach), which 2 metrics matter most and how do they change your CTA?
3. *Brief Gap Handling*: An agency says *"Make 12 viral posts for our SaaS client this month."* List 3 essential clarifications needed before starting.

### Expected Output
1. `LoopNote_Content_Pack.pdf` (or structured Markdown + PNGs): Reel script/storyboard, 5-slide LinkedIn carousel copy, IG + LinkedIn captions.
2. `LoopNote_Carousel_Slide1.png` and `LoopNote_Carousel_Slide2.png` (`1080x1350px`).
3. Written responses to the 3 diagnostic questions.

### Evaluation Rubric & Scoring Criteria (100 Points)

| Dimension | Weight | Critical? | 0–40% (Poor) | 41–74% (Developing) | 75–89% (Agency-Ready) | 90–100% (Exceptional) |
| :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| **1. Hook Strength & Retention Structure** | 25 pts | Yes | Generic opener ("In today's fast-paced world..."), buries the point, weak CTA | Decent topic but predictable hook or slow middle progression | Pattern-interrupt 3s hook speaking directly to PM pain; tight narrative to CTA | High-specificity angle that stops target persona scrolling immediately |
| **2. Platform Native Copy & Tone** | 25 pts | Yes | Uses banned buzzwords, robotic AI clichés, or identical copy on IG & LI | On-tone mostly, but LinkedIn lacks 2-line "see more" hook or IG feels stiff | Distinct platform voices, sharp human tone, zero fluff, clean formatting | Scroll-ready micro-copy, authentic PM vocabulary, compelling low-friction CTA |
| **3. Visual Execution & Readability** | 20 pts | Yes | Cluttered slides, tiny unreadable mobile font, off-tone stock aesthetics | Legible slides but generic layout or weak contrast between cover & Slide 2 | Crisp mobile-first typography, strong cover curiosity gap, clean visual hierarchy | Thumb-stopping editorial contrast + clear visual storytelling |
| **4. Funnel & Brief Alignment** | 15 pts | No | Posts focus on generic productivity quotes unrelated to LoopNote trials | Mentions product features without connecting pain -> trial value | Every asset maps clearly to PM pain -> LoopNote workflow -> free-trial CTA | Smart objection handling built naturally into Slide 4/CTA |
| **5. Strategic & Client Judgment** | 15 pts | No | Focuses only on likes/views; vague brief questions | Knows conversion metrics matter; generic platform differences | Pinpoints CTR/signup conversion, dwell time/saves, and sharp brief gap questions | Agency-strategist clarity (testing angles, asset dependencies, metric loops) |

### Passing Threshold
- **Minimum Overall**: **75 / 100**
- **Mandatory Floors**: Hook & Retention >= 15/25, Platform Native Copy >= 15/25, Visual Execution >= 12/20.

---

## Standardized Feedback Format (Freelancer & Agency View)

Every graded assessment MUST output the following structured JSON (defined in `skill-assessment-rubric.schema.json`) and render this 4-part summary to the freelancer:

```markdown
### Assessment Result: [Pass - Agency-Ready | Developing | Not Ready]
**Track**: Video Editing (Mid-Level) | **Overall Score**: 82 / 100 (Passing >= 75)  
**Verified Badge Granted**: Yes — `Agency-Ready: Short-Form Video`

#### 1. Scorecard Breakdown
- Hook & Narrative Pacing: **21 / 25** (Critical Floor: 15 — Passed)
- Captioning & Safe-Zone Compliance: **18 / 20** (Critical Floor: 12 — Passed)
- Audio Mixing & Sound Design: **14 / 20** (Critical Floor: 12 — Passed)
- Visual Polish & Technical Export: **17 / 20** (Critical Floor: 12 — Passed)
- Diagnostic Technical Judgment: **12 / 15**

#### 2. What Met Agency Expectations (Strengths)
- Strong 2-second visual hook and crisp B-roll rhythm between 0:04 and 0:18.
- Zero caption typos; 100% compliant with Instagram/TikTok UI safe zones.

#### 3. Specific Gaps Holding Back a Higher Tier
- **Audio Mixing (14/20)**: Music track competes with voiceover around 0:12–0:19; apply -6 dB sidechain/ducking under speech so dialogue stays around -14 LUFS.
- **Visual Polish (17/20)**: Color temperature shifts slightly warmer on the 3rd gym B-roll clip.

#### 4. Next Actionable Steps
- Practice matching white balance across mixed-lighting B-roll using an adjustment layer.
- Eligible immediately for Mid-Level Video Editing briefs; eligible to challenge Senior tier in 30 days.
```
