# BriefSetu • Step 2 delivery

[Agency dashboard](http://localhost:3000/agency/dashboard) · [Login](http://localhost:3000/login?role=agency) · [Landing page](http://localhost:3000/)

## Project and scope

The application uses Next.js 15.5.29 App Router, React 19, TypeScript, Tailwind 4, existing CSS variables and Lucide icons. Next route handlers use the existing Supabase SSR authentication, role guards and Postgres policies. The landing page uses its own landing-v2 layout and stylesheet. No application, package, database table or migration was added. The production server is bound to local loopback. There is no new public deployment.

The shared shell now carries navigation and design tokens across authenticated routes. The role-specific pages retain their own forms and business logic. Agency navigation starts with Communities, then Dashboard, Assessments, Projects, AI Brief Editor, Freelancers, Messages, Notifications and Settings.

## Components and features

- The sidebar persists compact mode, uses native title hints, and becomes a modal drawer on smaller screens. The header combines search, role-aware navigation, a notification badge and a profile menu. Non-dashboard pages place their own actions next to the page heading.
- The existing palette now uses shared light lavender-grey, white, purple, navy, muted grey, green, amber and red tokens. Light and dark mode use existing theme controls. Shared primitives include PageHeader, SectionHeader, DashboardCard, MetricCard, IconButton, Button variants, Badge, Popover, Drawer, FormField, ProgressBar, EmptyState, LoadingState, ErrorState and SuccessBanner.
- Performance and ActivityTimeline are reusable components. The chart shows recorded daily means over the observed dates in the selected 7, 30 or 90 calendar days. A single point uses the full period. No missing score becomes zero. Tooltips support mouse, touch and keyboard. The summary averages individual scores. Success counts passes among final pass/fail decisions.
- My Communities links to the selected conversation with description, membership and the latest available activity. Active Projects links to project workspaces with assigned names, due dates, progress and status. Recent Activity links four records. The scrollable project timeline includes up to twenty available events. The review queue links each pending submission to its exact candidate review with date, status and assessment title.
- The five shortcuts connect to community creation, assessment creation, project creation, invitations and the AI editor. Empty project and community states include creation actions.
- The assistant offers general and project-specific conversations. Browser session storage is separated by account and project and cleared on logout. A request includes the selected project title, deadline when available, and up to four previous user messages. It uses the existing advisory request path without the projectId write parameter, so chat does not overwrite the saved brief. Demo mode explains the sign-in requirement.

## Files changed

Paths below are relative to breif-setu. This inventory covers Step 2 only.

| File | Work |
|---|---|
| src/components/layout/AppShell.tsx | Unified the signed-in layout, role navigation, profile data and logout cleanup |
| src/components/shared/Workspace.tsx | Reused the header, profile dropdown, page heading and search across routes |
| src/components/shared/workspace.css | Shared palette, typography, cards, navigation and responsive rules |
| src/components/ui/button.tsx | Added a styling hook for signed-in secondary buttons |
| src/components/shared/ActivityTimeline.tsx | Extracted the reusable recent and project event lists |
| src/components/shared/Performance.tsx | Moved the existing chart from src/app/(agency)/agency/dashboard/Performance.tsx and decoupled its input type |
| src/components/shared/ActivityFeed.tsx | Added demo notification routing and read state |
| src/components/shared/AiBriefAssistant.tsx | Added per-account and per-project conversations and bounded prompt history |
| src/components/shared/InviteFreelancerPopover.tsx | Kept destination IDs on demo notifications |
| src/lib/workflow/models.ts | Optional assessment and community notification identifiers |
| src/lib/agency-search.ts | Shared record-to-route mapping and lazy directory lookup |
| src/app/(agency)/agency/dashboard/page.tsx | Integrated sections, individual review links, invite refresh and assistant context |
| src/app/(agency)/agency/dashboard/data.ts | Normalized dated record sources, review context and session identity |
| src/app/(agency)/agency/assessments/page.tsx | Filtered reviews from the published assessment card and wrapped mobile proficiency choices |
| src/app/(agency)/agency/projects/page.tsx | Consolidated assignee display and allowed dates to wrap |
| src/app/(agency)/agency/profile/page.tsx | Fixed narrow connected-project cards |
| src/app/api/agency/dashboard/route.ts | Added scoped search, task creation dates, published assessment creation dates and reviewer names |
| src/app/api/notifications/route.ts | Included outgoing pending invitations and identified delivery messages from attachment metadata |
| docs/step-2.md | This report |

## Data and limits

The dashboard calls /api/auth/me, /api/agency/dashboard, /api/notifications, /api/notifications?events&dashboard and /api/notifications?events&unread. Other agency pages load /api/agency/dashboard?search on search focus. The assistant uses /api/projects/[id] when it needs project context and /api/ai/brief/structure for generation. Sign out uses /api/auth/logout.

The agency query counts owned communities, visible directory profiles, published assessments, and projects in progress or review. Total Freelancers means visible directory profiles. The isolated demo instead counts distinct non-admin community members. The API reads tasks, community memberships, test submissions, assessment results, users, project messages and recorded review history. Search matches loaded titles, names and destinations. It is bounded to 100 projects, 50 published assessments, 50 profiles and up to 100 communities on the dashboard or 50 in other screens. The dashboard project list is active only.

Detailed history and read states depend on workspace_events. Outgoing invites depend on workspace_invites. When the event store is unavailable, the application uses available creation, update, review and submission records. It cannot recover missing historical transitions. A published assessment's creation date is shown as a creation event. A separate publication timestamp is unavailable. Task creation records come from active projects. No migration was applied to the hosted database.

## Verification

| Check | Result |
|---|---|
| Production and types | npm run build succeeded, including the framework type check and 58 static pages. npm run typecheck also passed. There is no standalone lint script. |
| Database test | tests/workspace-events.mjs passed in an isolated PGlite instance using the verification folder's dependency. The eight expected agency events were present, and the role and review checks passed. |
| Landing page | Original and final top-level public source hashes matched. Chrome loaded the landing page, followed the Platform anchor, opened Sign in and entered Demo Agency. This was a smoke test. |
| Access boundaries | Anonymous dashboard API returned 401. Freelancer demo exposed the freelancer notification destination and no agency project creation link. |
| Agency navigation | All nine sidebar links, all four statistics, both community cards, active project, all four View all actions, project filters, header actions and quick actions opened their destinations. The invitation dialog opened without sending a real invitation. |
| Activity | The four recent entries, project timeline link and pending card opened their related destinations. Chrome verified the named candidate review. Mark read and unread worked in demo. A notification opened its project. Browser Back and Forward restored the correct routes. |
| Search | Community, project, assessment and person queries returned matching results. An unmatched query returned zero. A search from another agency page opened the requested conversation. Demo person links open the corresponding community. Live person links query the directory. |
| Performance | In an isolated browser session, adding older dated test submissions resulted in 2, 3 and 4 plotted dates for 7, 30 and 90 days. The empty chart and both empty creation actions worked. Home and ArrowRight selected different scores. Touch and mouse tooltips displayed the date, mean and sample count. |
| Assistant | Open, close, demo send, project switch, isolation and restoration passed. The browser confirmed the project message was absent from the general conversation and reappeared on switching back. |
| Other controls | Sidebar collapse and expand, drawer navigation and Escape, profile menu, theme switch, refresh and demo exit passed. |
| Layout | All 44 Chrome page-width checks showed zero document overflow. The 11 screens were dashboard, communities, projects, assessments, briefs, freelancer discovery, messages, notifications, settings, new project and a project workspace. Widths were 1440, 768, 390 and 320 px. Dashboard also checked at 1024 px. |
| Fixes during inspection | Removed extra vertical space below mobile page headings. Corrected conflicting assignee labels, wrapping of assessment controls, and the 320 px profile project grid. |

Final browser runs used the explicitly labeled demo workspace and temporary local test data. No additional live user was created for Step 2. A populated signed-in Supabase workspace, external invitation delivery, saving live assessment results and live AI generation with project context were not tested in this step. The standalone application build and database tests do not establish those external outcomes. Browser tests used Chromium viewport emulation rather than physical devices.

## Screenshots from the local production build

[Desktop](../../stage2/desktop.png) · [Tablet](../../stage2/tablet.png) · [Mobile](../../stage2/mobile.png) · [320 px](../../stage2/narrow.png) · [1024 px](../../stage2/small.png)

[Sidebar collapsed](../../stage2/collapsed.png) · [Mobile drawer](../../stage2/drawer.png) · [Profile](../../stage2/profile.png) · [Search](../../stage2/search.png) · [Touch tooltip](../../stage2/touch.png) · [Mouse tooltip](../../stage2/tooltip.png)

[Assistant](../../stage2/assistant.png) · [Notifications](../../stage2/notifications.png) · [Invitation](../../stage2/invite.png) · [Dark theme](../../stage2/dark.png) · [Empty state](../../stage2/empty.png) · [Landing page](../../stage2/landing.png)

The verification scripts and logs are local to the sibling verification directory. Screenshots are local to the sibling stage2 directory.
