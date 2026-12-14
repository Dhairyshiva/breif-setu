"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Award, FolderKanban, RefreshCw, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { MetricCard } from "@/components/shared/MetricCard";
import { ErrorState, LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { MissingInfoNotification, Project } from "@/types";

export default function AgencyDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [alerts, setAlerts] = useState<MissingInfoNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const projs = await api.getProjects();
      const notifs = await api.getMissingInfoNotifications(projs);
      setProjects(projs);
      setAlerts(notifs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh agency dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getProjects()
      .then(async (projs) => {
        const notifs = await api.getMissingInfoNotifications(projs);
        if (!active) return;
        setProjects(projs);
        setAlerts(notifs);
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
      role="agency"
      title="Agency Dashboard"
      subtitle="Operations, AI Briefs & Talent Pipeline"
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => loadData(true)} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Link href="/agency/projects/new">
            <Button size="sm">Create Project</Button>
          </Link>
        </div>
      }
    >
      {error && <ErrorState message={error} onRetry={() => loadData(true)} />}
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Active Projects" value={projects.length} hint="Live workspace" icon={FolderKanban} />
            <MetricCard label="Community Members" value={128} hint="Vetted talent" icon={Users} />
            <MetricCard label="Assessment Submissions" value={18} hint="Rubric evaluated" icon={Award} />
            <MetricCard label="Missing Info Alerts" value={alerts.filter((a) => !a.resolved).length} hint="Action needed" icon={AlertTriangle} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2 items-stretch">
            <Card className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Missing Information Alerts</CardTitle>
                <Link href="/agency/notifications" className="text-xs font-medium text-blue-600 hover:underline">
                  View all →
                </Link>
              </CardHeader>
              <CardContent className="space-y-3 flex-1">
                {alerts.map((a) => (
                  <div key={a.id} className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-900">{a.field}</span>
                      <Badge variant="warning">{a.severity}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{a.message}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>AI Project Briefs</CardTitle>
                <Link href="/agency/projects/new" className="text-xs font-medium text-blue-600 hover:underline">
                  New brief →
                </Link>
              </CardHeader>
              <CardContent className="grid gap-3 flex-1">
                {projects.map((p) => (
                  <div key={p.id} className="flex flex-col justify-between rounded-lg border border-slate-200 p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-900 truncate">{p.title}</h4>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Badge variant={p.status === "active" ? "success" : "default"}>{p.status}</Badge>
                          <Badge variant="blue">{p.progress}%</Badge>
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{p.brief.overview}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-[11px] text-slate-500">Due: {p.dueDate}</span>
                      <Link href={`/agency/projects/${p.id}/brief`} className="text-xs font-medium text-blue-600 hover:underline">
                        Open AI Brief →
                      </Link>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
