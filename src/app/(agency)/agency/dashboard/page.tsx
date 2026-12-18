"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Building2,
  FolderKanban,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { InviteFreelancerPopover } from "@/components/shared/InviteFreelancerPopover";
import { MetricCard } from "@/components/shared/MetricCard";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { getDemoRole, loadDemoState } from "@/lib/demo/store";
import type { Project } from "@/types";

interface CommunityItem {
  id: string;
  name: string;
  category: string;
  created_at?: string;
}

interface AssessmentItem {
  id: string;
  title: string;
  is_published?: boolean;
  created_at?: string;
}

interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  badge: string;
  variant: "default" | "blue" | "warning" | "success";
}

export default function AgencyDashboard() {
  const [communities, setCommunities] = useState<CommunityItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [freelancerCount, setFreelancerCount] = useState(0);
  const [pendingSubmissions, setPendingSubmissions] = useState(0);
  const [recentFreelancerActivity, setRecentFreelancerActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [inviteNotice, setInviteNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        setCommunities([
          { id: "demo-com-1", name: "Northstar Design & Frontend Guild (Demo)", category: "design" },
        ]);
        const mappedProjects: Project[] = ds.projects.map((p) => {
          const done = ds.assignments.filter((a) => a.lifecycleStatus === "completed").length;
          const total = ds.assignments.length;
          return {
            id: p.id,
            title: p.title,
            agencyName: p.agencyName,
            status: p.status === "completed" ? "completed" : p.status === "draft" ? "draft" : "active",
            progress: total > 0 ? Math.round((done / total) * 100) : 0,
            dueDate: p.dueDate,
            brief: {
              overview: p.overview,
              objectives: p.objectives,
              deliverables: p.deliverables,
              timeline: p.dueDate,
              missingFields: p.missingFields,
            },
            tasks: ds.assignments.map((a) => ({
              id: a.id,
              title: a.title,
              completed: a.lifecycleStatus === "completed",
              priority: a.priority === "urgent" ? "high" : a.priority,
              assignee: a.assigneeName,
              dueDate: a.deadline,
            })),
          };
        });
        setProjects(mappedProjects);
        setAssessments(ds.assessments.map((a) => ({ id: a.id, title: a.title, is_published: true })));
        setFreelancerCount(4);
        setPendingSubmissions(
          ds.assignments.filter(
            (a) => a.lifecycleStatus === "submitted" || a.lifecycleStatus === "under_review"
          ).length
        );
        setRecentFreelancerActivity(
          ds.assignments.slice(0, 4).map((a) => ({
            id: a.id,
            title: `${a.assigneeName} — ${a.title}`,
            subtitle: `${a.projectTitle} • Due ${a.deadline}`,
            href: `/agency/projects/${a.projectId}`,
            badge: a.lifecycleStatus.replace("_", " "),
            variant: a.lifecycleStatus === "completed" ? "success" : "blue",
          }))
        );
        return;
      }

      const [projs, comRes, asmRes, frRes, revRes] = await Promise.all([
        api.getProjects(),
        fetch("/api/communities", { credentials: "include", cache: "no-store" }),
        fetch("/api/assessments", { credentials: "include", cache: "no-store" }),
        fetch("/api/freelancers", { credentials: "include", cache: "no-store" }),
        fetch("/api/reviews", { credentials: "include", cache: "no-store" }),
      ]);

      setProjects(projs);

      if (comRes.ok) {
        const cJson = await comRes.json();
        setCommunities(cJson?.data ?? []);
      }
      if (asmRes.ok) {
        const aJson = await asmRes.json();
        setAssessments(aJson?.data ?? []);
      }
      if (frRes.ok) {
        const fJson = await frRes.json();
        const rows = fJson?.data ?? [];
        setFreelancerCount(rows.length);
      }
      if (revRes.ok) {
        const rJson = await revRes.json();
        const reviews = rJson?.data ?? [];
        const pending = reviews.filter(
          (r: any) =>
            r.lifecycleStatus === "submitted" || r.lifecycleStatus === "under_review"
        );
        setPendingSubmissions(pending.length);
        setRecentFreelancerActivity(
          reviews.slice(0, 4).map((r: any) => ({
            id: r.id,
            title: `${r.assigneeName || "Freelancer"} — ${r.title}`,
            subtitle: `${r.projectTitle || "Project"}`,
            href: `/agency/projects/${r.projectId}`,
            badge: String(r.lifecycleStatus || "active").replace("_", " "),
            variant: r.lifecycleStatus === "approved" || r.lifecycleStatus === "completed" ? "success" : "warning",
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load agency overview.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const activeProjects = projects.filter((p) => p.status !== "completed");
  const attentionProjects = projects.filter(
    (p) => p.brief?.missingFields && p.brief.missingFields.length > 0
  );

  return (
    <AppShell
      role="agency"
      title="Agency Dashboard"
      subtitle="Overview of your communities, assessments, active projects, and talent pipeline"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => loadData(true)} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <InviteFreelancerPopover onInvited={(msg) => setInviteNotice(msg)} />
        </div>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6">
          {inviteNotice && <SuccessBanner message={inviteNotice} />}
          {error && <ErrorState message={error} onRetry={() => loadData(true)} />}

          {/* Primary KPI Overview */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <MetricCard
              label="Communities"
              value={communities.length}
              hint="Active talent groups"
              icon={Building2}
            />
            <MetricCard
              label="Freelancers"
              value={freelancerCount}
              hint="Verified in network"
              icon={Users}
            />
            <MetricCard
              label="Active Assessments"
              value={assessments.length}
              hint="Skill evaluations"
              icon={Award}
            />
            <MetricCard
              label="Pending Reviews"
              value={pendingSubmissions}
              hint="Submissions awaiting review"
              icon={AlertCircle}
            />
            <MetricCard
              label="Active Projects"
              value={activeProjects.length}
              hint="Currently in delivery"
              icon={FolderKanban}
            />
            <MetricCard
              label="Needs Attention"
              value={attentionProjects.length}
              hint="Missing info or review"
              icon={Sparkles}
            />
          </div>

          {/* Quick Actions */}
          <Card>
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">Quick Actions</p>
                <p className="text-xs text-slate-500">
                  Follow the agency workflow: Community → Assessment → Brief → Project
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/agency/communities">
                  <Button size="sm" variant="outline">
                    <Plus className="h-3.5 w-3.5" /> New Community
                  </Button>
                </Link>
                <Link href="/agency/assessments">
                  <Button size="sm" variant="outline">
                    <Award className="h-3.5 w-3.5" /> Create Assessment
                  </Button>
                </Link>
                <Link href="/agency/projects/new">
                  <Button size="sm" variant="outline">
                    <FolderKanban className="h-3.5 w-3.5" /> Create Project
                  </Button>
                </Link>
                <Link href={`/agency/projects/${projects[0]?.id ?? "proj-1"}/brief`}>
                  <Button size="sm">
                    <Sparkles className="h-3.5 w-3.5" /> Open AI Brief Editor
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Compact Activity Feeds & Attention Items */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Projects Requiring Attention */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base">Projects Requiring Attention</CardTitle>
                <Link href="/agency/projects" className="text-xs font-medium text-indigo-400 hover:underline">
                  All Projects
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {attentionProjects.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    All active projects are on track with complete briefs.
                  </p>
                ) : (
                  attentionProjects.slice(0, 4).map((p) => (
                    <Link
                      key={p.id}
                      href={`/agency/projects/${p.id}`}
                      className="block rounded-xl border border-slate-200/70 p-3 hover:border-indigo-400/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 truncate">{p.title}</p>
                        <Badge variant="warning">
                          {p.brief?.missingFields?.length
                            ? `${p.brief.missingFields.length} missing`
                            : "In Review"}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Due {p.dueDate} • {p.tasks[0]?.assignee || "Awaiting assignment"}
                      </p>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Recent Community Activity */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base">Recent Community Activity</CardTitle>
                <Link href="/agency/communities" className="text-xs font-medium text-indigo-400 hover:underline">
                  Open Groups
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {communities.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No communities yet. Create your first talent group to get started.
                  </p>
                ) : (
                  communities.slice(0, 4).map((c) => (
                    <Link
                      key={c.id}
                      href={`/agency/communities?id=${c.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200/70 p-3 hover:border-indigo-400/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
                        <p className="text-xs text-slate-500 capitalize">{c.category} community</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Recent Freelancer Activity */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base">Recent Freelancer Activity</CardTitle>
                <Link href="/agency/assessments" className="text-xs font-medium text-indigo-400 hover:underline">
                  Assessments
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {recentFreelancerActivity.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No recent freelancer submissions or assignment updates yet.
                  </p>
                ) : (
                  recentFreelancerActivity.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="block rounded-xl border border-slate-200/70 p-3 hover:border-indigo-400/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                        <Badge variant={item.variant}>{item.badge}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 truncate">{item.subtitle}</p>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
