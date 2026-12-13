# BRIEFSETU

AI-powered platform connecting **Agencies** and **Freelancers** through zero-hallucination structured project briefs, rubric-based skill assessments, communities, and project collaboration.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend & Auth**: Next.js Route Handlers (`src/app/api/`), Supabase Auth, Supabase PostgreSQL with Row Level Security (RLS), Supabase Storage
- **AI Integration**: Vercel AI SDK (`ai`, `@ai-sdk/google`, `@ai-sdk/anthropic`) with Zod validation and deterministic zero-hallucination fallbacks

## Quick Start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your Supabase project credentials (and optional AI provider key).
3. Run locally:
   ```bash
   npm run dev
   ```
4. Build & typecheck:
   ```bash
   npm run typecheck
   npm run build
   ```

## Documentation
- [`API_DOCS.md`](./API_DOCS.md)
- [`INTEGRATION_GUIDE.md`](./INTEGRATION_GUIDE.md)
- [`docs/PROJECT_UNDERSTANDING.md`](./docs/PROJECT_UNDERSTANDING.md)
- [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md)
- [`docs/FEATURE_TRACKER.md`](./docs/FEATURE_TRACKER.md)
- [`docs/INTEGRATION_STATUS.md`](./docs/INTEGRATION_STATUS.md)
- [`docs/TESTING_REPORT.md`](./docs/TESTING_REPORT.md)
