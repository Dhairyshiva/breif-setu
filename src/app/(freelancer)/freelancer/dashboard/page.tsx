"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckSquare, FolderKanban, MessageSquare, ArrowRight, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { MetricCard } from "@/components/shared/MetricCard";
import { LoadingState, ErrorState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Project, FreelancerProfile } from "@/types";

export default function FreelancerDashboard() {
  const [profile, setProfile] = useState<FreelancerProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [p, projs] = await Promise.all([api.getFreelancerProfile(), api.getProjects()]);
      setProfile(p);
      setProjects(projs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.getFreelancerProfile(), api.getProjects()])
      .then(([p, projs]) => {
        if (!active) return;
        setProfile(p);
        setProjects(projs);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell
      role="freelancer"
      title="Freelancer Dashboard"
      subtitle={profile ? `Welcome back, ${profile.name}` : "Your collaboration overview"}
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => loadData(true)} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Link href="/freelancer/discover">
            <Button size="sm">Discover Agencies</Button>
          </Link>
        </div>
      }
    >
      {loading && <LoadingState rows={4} />}
      {error && <ErrorState message={error} onRetry={() => loadData(true)} />}
      {!loading && !error && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Active Projects" value={projects.length} hint="Current workspace" icon={FolderKanban} />
            <MetricCard label="Avg Assessment Score" value={`${profile?.avgScore ?? 0}%`} hint="Verified rubric" icon={Award} />
            <MetricCard label="Completed Projects" value={profile?.completedProjects ?? 0} hint="Delivery history" icon={CheckSquare} />
            <MetricCard label="Messages" value={projects.length} hint="Active threads" icon={MessageSquare} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3 items-stretch">
            <Card className="lg:col-span-2 flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Active Project Workspace</CardTitle>
                <Link href="/freelancer/projects/proj-1" className="text-xs font-medium text-blue-600 hover:underline">
                  Open workspace →
                </Link>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 flex-1">
                {projects.map((proj) => (
                  <div key={proj.id} className="flex flex-col justify-between rounded-lg border border-slate-200 p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-semibold text-slate-900 truncate">{proj.title}</h4>
                          <p className="text-xs text-slate-500">{proj.agencyName} • Due {proj.dueDate}</p>
                        </div>
                        <Badge variant="blue" className="shrink-0">{proj.progress}%</Badge>
                      </div>
                      <div className="mt-3 h-2 w-full rounded-full bg-stone-100">
                        <div className="h-2 rounded-full bg-teal-700" style={{ width: `${proj.progress}%` }} />
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <Link href={`/freelancer/projects/${proj.id}/brief`}>
                        <Button variant="outline" size="sm">View AI Brief</Button>
                      </Link>
                      <Link href={`/freelancer/projects/${proj.id}/tasks`}>
                        <Button variant="ghost" size="sm">Assignments</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="flex flex-col justify-between">
              <CardHeader>
                <CardTitle>Next Skill Assessment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
                  <Badge variant="warning" className="mb-2">Invited</Badge>
                  <h4 className="text-sm font-semibold text-slate-900">Senior SaaS Frontend & Design Systems</h4>
                  <p className="mt-1 text-xs text-slate-500">Northstar Digital • 15 mins</p>
                </div>
                <Link href="/freelancer/assessments/asm-1" className="block">
                  <Button className="w-full" size="sm">
                    Start Assessment <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
