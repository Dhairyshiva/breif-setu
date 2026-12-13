# Team Integration Guide (BriefSetu)

## 1. Repository & Branching Workflow
- Current backend branch: `feat/backend-mvp`
- Push this repo to GitHub so all 4 teammates share one codebase:
  ```bash
  git add .
  git commit -m "feat: backend MVP with Supabase schema, RLS, and Next.js APIs"
  git remote add origin <YOUR_GITHUB_REPO_URL>
  git push -u origin main feat/backend-mvp
  ```
- Each teammate should pull `main` (after merging `feat/backend-mvp`) and work on their own feature branch:
  - Frontend: `feat/frontend-ui` (owns `src/app/(pages)/`, `src/components/`)
  - AI Developer: `feat/ai-agents` (integrates LLM inside `src/app/api/ai/briefs/parse/route.ts` or `src/lib/ai/`)
  - Researcher: provides finalized `assessments.questions` & `project_briefs.structured_data` JSON

## 2. Environment Setup
Copy `.env.local.example` to `.env.local` and fill in your Supabase project values (already configured locally for `BuildDocDX`):
```env
NEXT_PUBLIC_SUPABASE_URL=https://gjmwbgacgsabmonxgoqs.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_W4CWGnR0E7htQcu0IM9FBg_mUts5Ekw
SUPABASE_SECRET_KEY=
```
Then run:
```bash
npm install
npm run dev
```

## 3. How Frontend Connects
- Use `createBrowserSupabaseClient()` from `src/lib/supabase/client.ts` for client-side Supabase auth state or file uploads (`avatars`, `project-assets`, `submission-files`).
- Call `/api/*` routes directly with `fetch("/api/...", { credentials: "include" })` — cookies are read automatically by `src/lib/supabase/server.ts`.

## 4. How AI Developer Connects
- Open `src/app/api/ai/briefs/parse/route.ts` and replace `buildStructuredBriefFromPrompt()` with your Gemini/LLM call.
- Keep the output validated with `structuredBriefDataSchema` from `src/lib/validations/projects.ts` so DB storage and frontend rendering never break.
