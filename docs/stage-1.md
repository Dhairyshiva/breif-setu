# BriefSetu · Stage 1 delivery

[Agency dashboard](http://localhost:3000/agency/dashboard) · [Agency login](http://localhost:3000/login?role=agency)

This local production build implements the design foundation and agency overview. The other screens retain their existing layouts. Changes to destination pages are limited to receiving dashboard links and filters. No deployment or database migration was performed.

## A. Project inspection

Next.js 15.5.29 App Router, React 19.3.1 and TypeScript 5.9.3 power the application. Role-specific route groups live under src/app, shared UI under src/components, and service, authentication, demo and workflow utilities under src/lib. Next route handlers in src/app/api access Supabase Postgres through the existing SSR client, session cookies or bearer authentication and role guards. Database definitions live in supabase/migrations. The agency layout guards page access separately from API authorization.

Tailwind 4, globals.css and local components provide the styling. React hooks handle client state. Lucide provides icons. No chart dependency was present. The previous dashboard used fixed demo counts and mismatched review and assessment results. The replacement reads the relevant records directly.

## B. Design foundation

The shared workspace stylesheet builds on canvas, ink, muted, surface and line. Scoped tokens cover primary and secondary purple, lavender, success, warning, error, information, spacing, radius, shadow and type sizes. The dashboard opts into this styling through AppShell. Other routes can adopt it incrementally.

The shell reuses the existing navigation array with collapse, native title hints and a modal drawer. Workspace provides the application header, workspace search, icon buttons, page and section headers, dashboard card, profile dropdown using Popover, notification button, labeled field and progress bar. Existing Button variants, Badge, MetricCard, Card, ThemeToggle, invitation popover, empty, loading and error components remain in use. The activity list accepts either recent or chronological project records. A native SVG renders actual daily averages.

## C. Stage 1 file inventory

| Change | Path | Purpose |
|---|---|---|
| Added | src/components/shared/Workspace.tsx | Shared controls and layout primitives |
| Added | src/components/shared/workspace.css | Theme tokens, responsive layouts and interactions |
| Modified | src/components/layout/AppShell.tsx | Optional header, sidebar and modal navigation, logout handling |
| Modified | src/components/shared/MetricCard.tsx | Compact stat variant |
| Modified | src/components/shared/AiBriefAssistant.tsx | Inline entry, accessible send and isolated demo behavior |
| Modified | src/app/(agency)/agency/dashboard/page.tsx | Dashboard sections, links, activity and refresh |
| Added | src/app/(agency)/agency/dashboard/data.ts | Typed adapters for live and demo records |
| Added | src/app/(agency)/agency/dashboard/Performance.tsx | Daily scores, rates and periods |
| Added | src/app/api/agency/dashboard/route.ts | Authenticated read-only aggregation |
| Modified | src/app/(agency)/agency/communities/page.tsx | Open create form and select demo group by ID |
| Modified | src/app/(agency)/agency/assessments/page.tsx | Filter reviews by assessment ID and anchor published items |
| Modified | src/app/(agency)/agency/discover/page.tsx | Apply incoming name query |
| Modified | src/app/(agency)/agency/projects/page.tsx | Include in-review projects in active filter |
| Added | docs/stage-1.md | This report |

No source files deleted. Local browser runners and test captures are in the sibling verification and stage1 folders. The first build cache was moved to verification/initial-cache after OneDrive returned a readlink error on rebuild.

## D. Dashboard coverage

| Area | What is implemented |
|---|---|
| Header and welcome | Agency name, logo or initials, demo indicator, refresh time, search, notification badge, profile, theme, settings and logout |
| Statistics | Owned communities, visible freelancer directory, published tests, projects in progress or review. Demo freelancer count uses distinct non-admin community emails. |
| My communities | Description, member count, latest available activity or missing-history label, detail and creation links |
| Recent activity | Up to four recent messages, community, submission or project events, with timestamps and navigation |
| Project timeline | Newest four recorded project events and assignment reviews. Full history depends on available backend records. |
| Pending assessments | Submitted and under-review entries grouped by assessment ID, linked to the corresponding review list |
| Performance | 7, 30 and 90 local calendar days. Mean of recorded scores, passes divided by final pass/fail decisions, submission count and daily means. Missing scores are excluded. No points are invented for empty days. |
| Active projects | Up to four projects with names, due dates, status and completed-task fraction. No tasks is explicitly indicated. |
| Quick actions | Open existing creation forms for communities, assessments and projects, invitation popover and AI brief editor |
| Assistant | Inline notes and send, shared conversation window, agency API and explicit sign-in guidance in demo mode |

## E. Backend integration

GET /api/agency/dashboard uses requireAuth for agencies and user-scoped Supabase queries. It counts communities with membership aggregates, visible freelancer_profiles joined to users, published assessments and active projects including task assignees and review metadata. It pages through test_submissions joined to owned assessments, users and assessment_results. Answers and full task descriptions are omitted from the response.

GET /api/auth/me provides identity. GET /api/notifications?events provides workspace_events or the existing fallback. GET /api/notifications?events&unread supplies the bell. GET /api/notifications supplies message and assignment updates when detailed events are unavailable. POST /api/ai/brief/structure processes notes. POST /api/auth/logout ends the session. Demo records use the browser store.

## F. Browser verification

- Live Supabase registration returned 201 and login returned 200. The new agency endpoint returned 200 with counts of 0 communities, 10 visible profiles, 0 active tests and 0 active projects. The rendered cards matched those values.
- An intercepted, delayed 503 response exercised the loading and error UI. Retry recovered with real API data. An anonymous dashboard request redirected to login and the API returned 401. After profile logout the endpoint again returned 401.
- A live assistant send with synthetic project notes returned HTTP 200 and a structured brief. The response check did not validate model quality.
- Chrome demo checks opened the second community, project details, filtered submission reviews, settings, notifications, all three creation workflows, the invite popover and AI editor. Search by community name and Enter navigated to the intended community. Profile, theme change, sidebar collapse and restore, drawer open and Escape, assistant open and close, refresh and demo logout worked.
- The browser measured document width at 320, 360, 390, 412, 600, 768, 900, 1024, 1280, 1400 and 1440 pixels. No horizontal overflow appeared. Screenshot review caught wrapping on chart labels, corrected in the final build.
- All nine desktop navigation destinations, four statistic links, four View all links, both project filters and the mobile Messages link loaded their expected routes.
- With three isolated browser fixtures aged 1, 14 and 62 days, the chart displayed 1, 2 and 3 points across the three periods. Rounded means were 1%, 8% and 26%. The isolated empty state showed no scored submissions. Fixtures were confined to temporary browser storage.

## G. Build and tests

| Check | Result |
|---|---|
| npm ls --depth=0 | Dependency tree resolved, no new package added |
| npm run typecheck | Passed, exit 0 |
| npm run build | Passed, 58 static pages generated and dynamic routes compiled |
| npm run start | Running at localhost port 3000, loopback only |
| tests/workspace-events.mjs | Passed in isolated PGlite using a copy under verification with its test dependency |
| Lint | No standalone lint script or installed ESLint dependency. No independent lint pass claimed. |
| Chrome | No uncaught application errors observed in the final demo navigation runs. The deliberate 503 was part of the recovery test. |

## H. Remaining limitations

- The connected account reported limited history. Full event recording and reliable unread counts depend on the existing workspace events migration. The dashboard displays available dated records. It cannot reconstruct absent assignment, approval, submission, review or completion times.
- The live test agency was new and had no projects or assessments. Populated project, community, timeline and assessment interactions used the existing demo store. No live invitations were sent and no review scores were saved. This stage does not establish that the hosted invitation or review migrations are installed. Google OAuth and a freelancer-role denial were not retested.
- One synthetic Stage One QA agency remains in Supabase after logout. No passwords, keys or tokens are included here.
- Live Total Freelancers means directory profiles visible under current access rules. Search covers navigation and loaded records, up to 100 active projects, 100 owned communities, 50 published assessments and 50 directory profiles. The existing list pages have their own limits. Search is not a full database or message-body search.
- Verification used Chromium viewport emulation. Physical devices and other browser engines were not tested. Localhost is available on this computer only.

## I. Captures from the running application

The populated views show the existing demo workspace. The connected view shows actual server counts for the new QA account.

[Desktop with expanded sidebar](../../stage1/desktop.png) · [Tablet](../../stage1/tablet.png) · [Mobile](../../stage1/mobile.png) · [Connected account](../../stage1/connected.png)

[Collapsed sidebar](../../stage1/collapsed.png) · [Mobile drawer](../../stage1/drawer.png) · [Search](../../stage1/search.png) · [Profile](../../stage1/profile.png) · [Invitation](../../stage1/invite.png) · [Assistant](../../stage1/assistant.png) · [Dark theme](../../stage1/dark.png) · [Empty state](../../stage1/empty.png)
