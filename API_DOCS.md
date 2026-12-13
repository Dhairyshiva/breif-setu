# BriefSetu Backend API Documentation

Base URL: `/api`

## Response Envelope

All endpoints return JSON in a consistent envelope:

- **Success**:
  ```json
  { "data": { ... } }
  ```
- **Error**:
  ```json
  {
    "error": {
      "code": "BAD_REQUEST | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | VALIDATION_ERROR | INTERNAL_ERROR",
      "message": "Human-readable description",
      "details": {}
    }
  }
  ```

## Authentication

Endpoints accept either:
1. Browser session cookies (handled automatically by `@supabase/ssr` when using Next.js), or
2. `Authorization: Bearer <accessToken>` header (returned by `POST /api/auth/login` or `POST /api/auth/register`).

---

## Endpoints

### Health
- `GET /api/health` — Public. Verifies API and Supabase DB connectivity.

### Auth
- `POST /api/auth/register` — Body: `{ email, password, fullName, role: "freelancer" | "agency", companyName?, headline? }`
- `POST /api/auth/login` — Body: `{ email, password }` → returns `user` + `session.accessToken`
- `POST /api/auth/logout` — Signs out current session
- `GET /api/auth/me` — Authenticated. Returns current user, role, and role-specific profile.

### Profiles
- `GET /api/freelancers?skill=&availability=` — Authenticated. Lists freelancer profiles.
- `GET /api/freelancers/:id` — Authenticated. Returns single freelancer profile.
- `PATCH /api/freelancers/me` — Role: `freelancer`. Updates own freelancer profile.
- `GET /api/agencies/:id` — Authenticated. Returns single agency profile.
- `PATCH /api/agencies/me` — Role: `agency`. Updates own agency profile.

### Communities
- `GET /api/communities?category=&q=` — Authenticated. Lists visible communities.
- `POST /api/communities` — Authenticated. Creates a community and joins creator as `owner`.
- `GET /api/communities/:id` — Authenticated. Returns community details + `memberCount`.
- `POST /api/communities/:id/join` — Authenticated. Joins community.
- `DELETE /api/communities/:id/join` — Authenticated. Leaves community.
- `GET /api/communities/:id/messages` — Community members. Lists community messages.
- `POST /api/communities/:id/messages` — Community members. Posts a message (`{ content, attachments? }`).

### Assessments
- `GET /api/assessments?skill=&difficulty=` — Authenticated. Lists published assessments (`correctAnswer` stripped for non-creators).
- `POST /api/assessments` — Authenticated. Creates an assessment (`{ title, skillTags, questions, passingScore?, ... }`).
- `GET /api/assessments/:id` — Authenticated. Returns assessment details.
- `POST /api/assessments/:id/submissions` — Role: `freelancer`. Submits `{ answers: { [questionId]: string } }`. Auto-grades objective questions and returns `{ submission, result }`.
- `GET /api/assessments/:id/results?freelancerId=` — Authenticated. Freelancers see their own results; agencies can view results.

### Projects, Briefs & Tasks
- `GET /api/projects?status=` — Authenticated. Lists open projects and projects where user is `agency_id` or `freelancer_id`.
- `POST /api/projects` — Role: `agency`. Creates a project.
- `GET /api/projects/:id` — Authenticated (open or participant). Returns project + `project_briefs`.
- `PATCH /api/projects/:id` — Role: `agency` (owner). Updates project.
- `DELETE /api/projects/:id` — Role: `agency` (owner). Deletes project.
- `POST /api/projects/:id/assign` — Role: `agency` (owner). Body: `{ freelancerId }`. Assigns freelancer and sets status to `in_progress`.
- `GET /api/projects/:id/brief` — Project participant or open project. Returns structured brief.
- `PUT /api/projects/:id/brief` — Role: `agency` (owner). Stores/updates structured brief (auto-increments `version`).
- `POST /api/projects/:id/brief/approve` — Role: `agency` (owner). Marks brief `approved_by_agency = true`.
- `GET /api/projects/:id/tasks` — Project participants. Lists tasks ordered by `position`.
- `POST /api/projects/:id/tasks` — Project participants. Creates a task.
- `PATCH /api/tasks/:taskId` — Project participants. Updates task status/priority/assignee.
- `DELETE /api/tasks/:taskId` — Role: `agency`. Deletes task.
- `GET /api/projects/:id/messages` — Project participants. Lists project messages.
- `POST /api/projects/:id/messages` — Project participants. Sends project message.

### AI Integration Contract
- `POST /api/ai/briefs/parse` — Role: `agency`. Body: `{ projectId?, rawPrompt, context?: { industry?, budgetRange?, deadline? } }`. Validates and returns `{ structuredData, brief }`.
