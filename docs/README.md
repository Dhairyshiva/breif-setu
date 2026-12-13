# AI & Agentic Layer (`Brief setu 2.0`)

Server-side AI integration for the agency-freelancer collaboration platform, built with TypeScript, Zod, and the Vercel AI SDK (`ai` + `@ai-sdk/google` / `@ai-sdk/anthropic`).

## Owned Directories

- `src/lib/ai/` — Provider config, structured JSON generation with bounded retries, and normalized error handling.
- `src/lib/agents/project-structuring/` — **Agent 1**: Unstructured brief extraction, deterministic completeness checking, clarification questions, and iterative refinement.
- `src/lib/agents/skill-assessment/` — **Agent 2**: Job-relevant assessment generation, deterministic objective scoring, separated qualitative feedback, immutable passing thresholds, and human-review flagging.
- `src/app/api/ai/` — Next.js App Router server-side Route Handlers.
- `docs/ai/` — Architecture, API contracts, and test cases.

## Required Packages (Install in Shared Repo)

```bash
npm install ai @ai-sdk/google @ai-sdk/anthropic zod
npm install -D vitest
```

Ensure `tsconfig.json` maps `"@/*": ["./src/*"]`.

## Environment Variables (Server-Only `.env.local`)

Never prefix AI keys with `NEXT_PUBLIC_`.

```env
# Choose: google | anthropic | gateway
AI_PROVIDER=google

# Provide the key matching AI_PROVIDER:
GOOGLE_GENERATIVE_AI_API_KEY=...
# ANTHROPIC_API_KEY=...
# AI_GATEWAY_API_KEY=...

# Optional overrides:
# AI_MODEL=gemini-2.5-flash
# AI_TIMEOUT_MS=25000
# AI_MAX_RETRIES=2
```

## API Endpoints

| Method | Path | Request Schema | Response |
| --- | --- | --- | --- |
| `POST` | `/api/ai/brief/structure` | `StructureBriefInputSchema` | `{ data: ProjectBrief }` |
| `POST` | `/api/ai/brief/refine` | `RefineBriefInputSchema` | `{ data: ProjectBrief }` |
| `POST` | `/api/ai/assessment/generate` | `GenerateAssessmentInputSchema` | `{ data: AssessmentOutput }` |
| `POST` | `/api/ai/assessment/evaluate` | `EvaluateSubmissionInputSchema` | `{ data: AssessmentEvaluationOutput }` |

All error responses follow:
```json
{
  "error": {
    "code": "INVALID_INPUT | CONFIG_ERROR | AI_VALIDATION_FAILED | PROVIDER_UNAVAILABLE | RATE_LIMITED | TIMEOUT",
    "message": "Human-readable error description",
    "retryable": true
  }
}
```