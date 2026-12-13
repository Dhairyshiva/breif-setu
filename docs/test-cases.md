# AI Agent Example Test Cases

## Agent 1: Project Structuring Agent

### Case 1.1 — Sparse / Ambiguous Agency Input (Must Return `incomplete`)

**Request (`POST /api/ai/brief/structure`):**
```json
{
  "rawInstructions": "We need a freelancer to build a modern landing page for our fintech app. Should look clean and convert well. Need it soon."
}
```

**Expected Behavior:**
- `completionStatus`: `"incomplete"`
- `deadline`: `null` (never invented from "soon")
- `budget`: `{ "amount": null, "currency": null, "type": "unspecified" }`
- `missingInformation` includes `deadline`, `budget`, `deliverables`, `acceptanceCriteria`, `requiredSkills`.
- `clarificationQuestions` contains targeted questions for each missing field.

### Case 1.2 — Agency Answers Clarifications (`POST /api/ai/brief/refine`)

**Request:**
```json
{
  "currentBrief": { "...": "output from Case 1.1" },
  "clarificationAnswers": [
    { "questionId": "q_deadline", "answer": "2026-12-30" },
    { "questionId": "q_budget", "answer": "$2,500 USD fixed" },
    { "questionId": "q_deliverables", "answer": "Responsive Next.js landing page + deployed preview" },
    { "questionId": "q_requiredSkills", "answer": "Next.js, Tailwind CSS, TypeScript" },
    { "questionId": "q_acceptanceCriteria", "answer": "Lighthouse performance >= 90 and mobile responsive across iOS/Android" }
  ]
}
```

**Expected Behavior:**
- All answered fields are populated accurately.
- `completionStatus` transitions to `"ready_for_review"` once all essential fields are resolved.

---

## Agent 2: Skill Assessment Agent

### Case 2.1 — Generate Assessment (`POST /api/ai/assessment/generate`)

**Request:**
```json
{
  "agencyRequirements": "Build a Next.js App Router dashboard with authenticated API routes and PostgreSQL integration.",
  "requiredSkills": ["Next.js", "TypeScript", "SQL"],
  "desiredSkillLevel": "intermediate",
  "passingThreshold": 75,
  "questionCount": 4,
  "rubric": [
    { "criterion": "Next.js App Router", "weight": 40, "description": "Server/Client component boundaries and Route Handlers" },
    { "criterion": "TypeScript Safety", "weight": 30, "description": "Strict typing and schema validation" },
    { "criterion": "API & Data Modeling", "weight": 30, "description": "Safe SQL queries and error handling" }
  ]
}
```

**Expected Behavior:**
- Returns 4 questions/tasks tagged with `skill`, `type`, `difficulty`, and `evaluationCriteria`.
- `passingThreshold` is guaranteed to equal `75`.

### Case 2.2 — Evaluate Submission with Dispute (`POST /api/ai/assessment/evaluate`)

**Expected Behavior:**
- `objectiveScore` is computed deterministically in `scorer.ts` (never by the LLM).
- `subjectiveFeedback`, `strengths`, and `improvementAreas` are separated from `objectiveScore`.
- `passingThreshold` remains `75`.
- When `disputed: true`, `requiresHumanReview` is `true` and `disputeStatus` is `"pending_human_review"`.
- `disclaimer` explicitly states the assessment does not perfectly verify overall professional ability.