"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  Building2,
  CalendarDays,
  ChevronRight,
  FolderKanban,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AiBriefAssistant } from "@/components/shared/AiBriefAssistant";
import { InviteFreelancerPopover } from "@/components/shared/InviteFreelancerPopover";
import { MetricCard } from "@/components/shared/MetricCard";
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { DashboardCard, PageHeader, ProgressBar } from "@/components/shared/Workspace";
import { Badge } from "@/components/ui/badge";
import { Performance } from "@/components/shared/Performance";
import { ActivityTimeline } from "@/components/shared/ActivityTimeline";
import { destinations, communityLink, projectLink, reviewLink } from "@/lib/agency-search";
import { loadDashboard, activity, type Dashboard } from "./data";

const create = "/agency/communities?create=1";
const stats = [
  ["Total Communities", Building2, "/agency/communities", "Your communities"],
  ["Total Freelancers", Users, "/agency/discover", "Directory profiles"],
  ["Active Assessments", Award, "/agency/assessments?tab=published", "Published tests"],
  ["Active Projects", FolderKanban, "/agency/projects?filter=active", "In progress or review"],
] as const;
function view(href: string) {
  return (
    <Link className="ws-link" href={href}>
      View all <ArrowUpRight />
    </Link>
  );
}
function Overview({ data, refresh, busy }: { data: Dashboard; refresh: () => void; busy: boolean }) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const entries = activity(data);
  const pending = data.submissions
    .filter((s) => ["submitted", "under_review"].includes(s.status))
    .sort((a, b) => Date.parse(b.submittedAt ?? "") - Date.parse(a.submittedAt ?? ""));
  const empty = (title: string, description: string, label: string, href: string) => (
    <EmptyState title={title} description={description} actionLabel={label} onAction={() => router.push(href)} />
  );
  return (
    <div className="ws-grid">
      <PageHeader
        eyebrow={data.demo ? "Demo workspace · Sample data" : "Agency dashboard"}
        title={"Welcome back, " + data.name}
        description="Here’s what’s happening across your agency today."
      >
        <button className="ws-sync" onClick={refresh} disabled={busy} aria-label="Refresh dashboard">
          <i />
          {busy
            ? "Updating…"
            : "Updated " + data.updated.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
          <RefreshCw />
        </button>
      </PageHeader>
      {data.warning && <ErrorState message={data.warning} onRetry={refresh} />}
      <div className="ws-stats">
        {stats.map(([label, icon, href, hint], i) => (
          <Link href={href} key={label}>
            <MetricCard
              compact
              label={label}
              icon={icon}
              value={data.totals[i] ?? "—"}
              hint={data.demo && i === 1 ? "Community members" : hint}
            />
          </Link>
        ))}
      </div>
      <section aria-label="Quick actions" className="ws-actions">
        <Link href={create}>
          <Building2 />
          Create Community
        </Link>
        <Link href="/agency/assessments">
          <Award />
          Create Assessment
        </Link>
        <Link href="/agency/projects/new">
          <Plus />
          Create Project
        </Link>
        <InviteFreelancerPopover
          onInvited={(msg) => {
            setNotice(msg);
            refresh();
            window.dispatchEvent(new Event("inbox-change"));
          }}
        />
        <Link href="/agency/briefs">
          <Sparkles />
          AI Brief Editor
        </Link>
      </section>
      {notice && <SuccessBanner message={notice} />}
      <div className="ws-pair">
        <Performance rows={data.submissions} now={data.updated} />
        <DashboardCard
          title="Recent activity"
          subtitle="Latest updates across your agency"
          action={view("/agency/notifications")}
        >
          <ActivityTimeline items={entries} />
        </DashboardCard>
      </div>
      <div className="ws-pair ws-work">
        <DashboardCard title="Active projects" action={view("/agency/projects?filter=active")}>
          {data.projects.length
            ? data.projects.slice(0, 4).map((p) => {
                const progress = p.total ? Math.round((100 * p.done) / p.total) : 0;
                return (
                  <Link key={p.id} href={projectLink(p.id)} className="ws-project">
                    <FolderKanban />
                    <div>
                      <h3>{p.title}</h3>
                      <small>{p.names.join(", ") || "Unassigned"}</small>
                    </div>
                    <span>
                      <CalendarDays />
                      {p.deadline
                        ? new Date(p.deadline.slice(0, 10) + "T00:00:00").toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "No deadline"}
                    </span>
                    <div>
                      {progress}% · {p.total ? p.done + " of " + p.total + " tasks" : "No tasks"}
                      <ProgressBar label={p.title} value={progress} />
                    </div>
                    <Badge variant="blue">{p.status === "in_review" ? "In review" : "In progress"}</Badge>
                    <ChevronRight />
                  </Link>
                );
              })
            : empty(
                "No active projects",
                "Create a project to start assigning work.",
                "Create Project",
                "/agency/projects/new",
              )}
          <div className="ws-foot">
            <Link href="/agency/projects?filter=attention">Needs attention</Link>
            <Link href="/agency/projects?filter=completed">Completed projects</Link>
          </div>
        </DashboardCard>
        <DashboardCard title="My communities" action={view("/agency/communities")}>
          {data.communities.length ? (
            <div className="ws-groups">
              {data.communities.slice(0, 3).map((c) => {
                const last = entries.find((e) => e.href === communityLink(c.id));
                return (
                  <Link href={communityLink(c.id)} key={c.id}>
                    <Building2 />
                    <h3>
                      {c.name} <ArrowUpRight aria-hidden="true" size={15} className="inline" />
                    </h3>
                    <p>{c.description || "No description yet"}</p>
                    <small>
                      {c.memberCount} {c.memberCount === 1 ? "member" : "members"} ·{" "}
                      {last
                        ? "Updated " + new Date(last.happened_at).toLocaleDateString()
                        : "No recent activity recorded"}
                    </small>
                  </Link>
                );
              })}
            </div>
          ) : (
            empty(
              "Start your first community",
              "Bring freelancers together for project updates and assessments.",
              "Create Community",
              create,
            )
          )}
        </DashboardCard>
      </div>
      <div className="ws-pair">
        <DashboardCard title="Pending assessment submissions" action={view("/agency/assessments?tab=review")}>
          {pending.length ? (
            <div className="ws-queue">
              {pending.map((item) => (
                <Link
                  className="ws-review"
                  key={item.id}
                  href={reviewLink(item.assessmentId) + "&submission=" + encodeURIComponent(item.id)}
                >
                  <Award />
                  <div>
                    <h3>{item.assessmentTitle}</h3>
                    <p>
                      {item.freelancerName || "Freelancer"} ·{" "}
                      {item.submittedAt
                        ? new Date(item.submittedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "Date unavailable"}
                    </p>
                  </div>
                  <Badge variant="warning">{item.status === "submitted" ? "Pending" : "Under review"}</Badge>
                  <span className="ws-link">
                    Review <ChevronRight />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="All caught up" description="No submissions are waiting for review." />
          )}
        </DashboardCard>
        <DashboardCard
          title="Project activity timeline"
          subtitle={data.limited ? "Partial history · Available records only" : "Most recent events first"}
        >
          <ActivityTimeline timeline items={entries.filter((e) => e.href.startsWith("/agency/projects/"))} />
        </DashboardCard>
      </div>
      <AiBriefAssistant inline demo={data.demo} accountId={data.accountId} projects={data.projects} />
    </div>
  );
}
export default function AgencyDashboard() {
  const [data, setData] = useState<Dashboard>();
  const [error, setError] = useState("");
  const [version, set] = useState(0);
  const [busy, loading] = useState(true);
  const refresh = () => set((n) => n + 1);
  useEffect(() => {
    const controller = new AbortController();
    loading(true);
    setError("");
    loadDashboard(controller.signal)
      .then((d) => {
        if (!controller.signal.aborted) setData(d);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message || "Could not load your dashboard");
      })
      .finally(() => {
        if (!controller.signal.aborted) loading(false);
      });
    return () => controller.abort();
  }, [version]);
  const items = data ? destinations(data) : [];
  return (
    <AppShell
      role="agency"
      title="Dashboard"
      dashboard={{ name: data?.name ?? "Agency", avatar: data?.avatar, items }}
    >
      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : data ? (
        <Overview data={data} refresh={refresh} busy={busy} />
      ) : (
        <LoadingState rows={5} />
      )}
    </AppShell>
  );
}
