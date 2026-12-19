import { getDemoRole, loadDemoState } from "@/lib/demo/store";

export type Submission = {
  id: string;
  assessmentTitle: string;
  assessmentId: string;
  freelancerName?: string;
  status: string;
  score?: number;
  submittedAt?: string;
};
type Community = {
  members?: { name: string }[];
  id: string;
  name: string;
  description?: string;
  memberCount: number;
  created_at?: string;
};
type Project = {
  id: string;
  title: string;
  deadline?: string;
  status: string;
  names: string[];
  done: number;
  total: number;
  reviews: { reviewer?: string; title: string; status: string; at: string }[];
};
type Overview = {
  taskEvents?: Activity[];
  communities: Community[];
  projects: Project[];
  assessments: { id: string; title: string; created_at?: string }[];
  people: string[];
  totals: number[];
  submissions: Submission[];
};
import type { Activity } from "@/components/shared/ActivityTimeline";
import { communityLink, projectLink, reviewLink } from "@/lib/agency-search";
type Notice = { type: string; title: string; description: string; projectId?: string; createdAt: string };
export type Dashboard = Overview & {
  accountId: string;
  demo: boolean;
  name: string;
  avatar?: string;
  events: Activity[];
  limited: boolean;
  warning?: string;
  updated: Date;
};
function sample(): Dashboard {
  const ds = loadDemoState();
  const communities = (ds.communities ?? []).map((c) => ({ ...c, memberCount: c.members.length }));
  const people = [
    ...new Map(
      communities.flatMap((c) =>
        c.members.filter((m) => !m.role.includes("Admin")).map((m) => [m.email, m.name] as const),
      ),
    ).values(),
  ];
  const projects = ds.projects
    .filter((p) => ["active", "in_progress", "in_review"].includes(p.status))
    .map((p) => {
      const tasks = ds.assignments.filter((t) => t.projectId === p.id);
      return {
        ...p,
        deadline: p.dueDate,
        names: [...new Set(tasks.map((t) => t.assigneeName).filter(Boolean))],
        done: tasks.filter((t) => t.lifecycleStatus === "completed").length,
        total: tasks.length,
        reviews: tasks.flatMap((t) =>
          (t.reviewHistory ?? []).map((h) => ({
            at: h.reviewedAt,
            title: t.title,
            status: h.status,
            reviewer: h.reviewerName,
          })),
        ),
      };
    });
  return {
    accountId: "demo-agency",
    demo: true,
    name: ds.agencyProfile.name,
    avatar: ds.agencyProfile.logoUrl === "/briefsetu-logo.jpg" ? undefined : ds.agencyProfile.logoUrl,
    communities,
    people,
    projects,
    assessments: ds.assessments,
    submissions: ds.assessmentSubmissions ?? [],
    totals: [communities.length, people.length, ds.assessments.length, projects.length],
    limited: true,
    updated: new Date(),
    events: [
      ...ds.notifications
        .filter((n) => n.createdAt.includes("T") && (n.projectId || n.communityId || n.assessmentId))
        .map((n) => ({
          label: n.title + " · " + n.description,
          happened_at: n.createdAt,
          href: n.projectId
            ? projectLink(n.projectId)
            : n.communityId
              ? communityLink(n.communityId)
              : "/agency/assessments?tab=published#" + n.assessmentId,
        })),
      ...(ds.communityMessages ?? []).map((m) => ({
        label: m.senderName + " · " + m.content,
        href: communityLink(m.communityId),
        happened_at: m.createdAt,
      })),
    ],
  };
}
async function read<T>(path: string, signal: AbortSignal): Promise<T> {
  const res = await fetch("/api/" + path, { signal, cache: "no-store" });
  if (res.status === 401) throw Error("Session expired. Please sign in again.");
  if (res.status === 403) throw Error("An agency account is required.");
  const body = await res.json();
  if (!res.ok || !body.data) throw Error(body.error?.message || "Dashboard unavailable");
  return body.data;
}
export async function loadDashboard(signal: AbortSignal): Promise<Dashboard> {
  if (getDemoRole() === "agency") return sample();
  const [overview, user, history, inbox] = await Promise.all([
    read<Overview>("agency/dashboard", signal),
    read<{ id: string; fullName: string; avatarUrl?: string; profile?: { company_name?: string } }>(
      "auth/me",
      signal,
    ),
    read<{ events: Activity[]; limited?: boolean; partial?: boolean }>(
      "notifications?events&dashboard",
      signal,
    ).catch(() => null),
    read<{ notifications: Notice[] }>("notifications", signal).catch(() => null),
  ]);
  const events = (history?.events ?? []).filter(
    (e) => e.href.startsWith("/agency/") && !e.label.startsWith("Submission received"),
  );
  if (!history || history.limited) {
    for (const c of overview.communities)
      if (c.created_at)
        events.push({
          label: "Community created · " + c.name,
          href: communityLink(c.id),
          happened_at: c.created_at,
        });
  }
  for (const n of inbox?.notifications ?? [])
    if (n.projectId && (history?.limited || !history || n.type === "review_submitted"))
      events.push({
        label: n.title + " · " + n.description,
        href: projectLink(n.projectId),
        happened_at: n.createdAt.includes("T") ? n.createdAt : n.createdAt.replace(" ", "T") + "Z",
      });
  return {
    ...overview,
    events,
    accountId: user.id,
    demo: false,
    updated: new Date(),
    name: user.profile?.company_name || user.fullName || "Agency",
    avatar: user.avatarUrl,
    limited: !history || !!history.limited,
    warning: !history || history.partial || !inbox ? "Some activity could not be loaded." : undefined,
  };
}
export function activity(data: Dashboard) {
  const entries = [...data.events, ...(data.taskEvents ?? [])];
  for (const test of data.assessments)
    if (test.created_at)
      entries.push({
        label: "Published assessment created · " + test.title,
        href: "/agency/assessments?tab=published#" + test.id,
        happened_at: test.created_at,
      });
  for (const s of data.submissions)
    if (s.submittedAt)
      entries.push({
        label: (s.freelancerName || "Freelancer") + " submitted " + s.assessmentTitle,
        href: reviewLink(s.assessmentId) + "&submission=" + encodeURIComponent(s.id),
        happened_at: s.submittedAt,
      });
  for (const p of data.projects)
    for (const h of p.reviews)
      entries.push({
        label:
          (h.reviewer ? h.reviewer + " · " : "") +
          "Assignment " +
          h.status.replaceAll("_", " ") +
          " · " +
          h.title +
          " · " +
          p.title,
        href: projectLink(p.id),
        happened_at: h.at,
      });
  return entries
    .filter((e) => Number.isFinite(Date.parse(e.happened_at)))
    .sort((a, b) => Date.parse(b.happened_at) - Date.parse(a.happened_at));
}
