"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, CheckCircle2, Circle, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDemoRole, loadDemoState } from "@/lib/demo/store";
import type { CollaboratorProgressSummary } from "@/app/api/collaborators/progress/route";

export default function AgencyCollaboratorProgressPage() {
  const [collaborators, setCollaborators] = useState<CollaboratorProgressSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProgress = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const completed = ds.assignments.filter((a) => a.lifecycleStatus === "completed").length;
        const total = ds.assignments.length;
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
        setCollaborators([
          {
            collaboratorId: "demo-freelancer",
            collaboratorName: ds.freelancerProfile.name,
            collaboratorEmail: "demo-freelancer@briefsetu.local",
            headline: ds.freelancerProfile.headline,
            totalAssigned: total,
            completedCount: completed,
            pendingCount: total - completed,
            completionPercentage: pct,
            progressStatus: pct === 100 ? "Completed" : "In Progress",
            checklist: ds.assignments.map((a) => ({
              id: a.id,
              projectId: a.projectId,
              projectTitle: a.projectTitle,
              assignmentId: a.id,
              assignmentTitle: a.title,
              requirement: a.description,
              completed: a.lifecycleStatus === "completed",
              status: a.lifecycleStatus,
              dueDate: a.deadline,
            })),
            missingItems: [],
          },
        ]);
        return;
      }

      const res = await fetch("/api/collaborators/progress", {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Failed to load collaborator progress.");
      }
      const json = await res.json();
      setCollaborators(json?.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load progress analytics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProgress(false);
  }, [loadProgress]);

  return (
    <AppShell
      role="agency"
      title="Collaborator Progress Analytics"
      subtitle="Separate progress graph and requirement checklist for every collaborator"
      actions={
        <Button size="sm" variant="outline" onClick={() => loadProgress(true)} disabled={refreshing}>
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      }
    >
      {error && <ErrorState message={error} onRetry={() => loadProgress(true)} />}

      {loading ? (
        <LoadingState rows={3} />
      ) : collaborators.length === 0 ? (
        <EmptyState
          title="No collaborator progress data yet"
          description="Create assignments for your projects to monitor each collaborator's progress graph."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {collaborators.map((c) => {
            const completedWidth = c.completionPercentage;
            const pendingWidth = 100 - completedWidth;
            const statusVariant =
              c.progressStatus === "Completed"
                ? "success"
                : c.progressStatus === "Needs Attention"
                ? "warning"
                : "blue";

            return (
              <Card key={c.collaboratorId} className="flex flex-col">
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-indigo-600" />
                      {c.collaboratorName}
                    </CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">{c.headline}</p>
                  </div>
                  <Badge variant={statusVariant}>{c.progressStatus}</Badge>
                </CardHeader>

                <CardContent className="space-y-4 flex-1">
                  {/* Individual Progress Graph */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-900">Completion Rate</span>
                      <span className="text-lg font-bold text-indigo-600">{c.completionPercentage}%</span>
                    </div>

                    {/* Stacked Bar Graph */}
                    <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200 flex">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${completedWidth}%` }}
                        title={`Completed: ${c.completedCount}`}
                      />
                      <div
                        className="h-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${pendingWidth}%` }}
                        title={`Pending: ${c.pendingCount}`}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                      <div className="rounded-lg bg-white border border-slate-200 p-2">
                        <span className="block text-slate-500">Total</span>
                        <span className="font-bold text-slate-900 text-sm">{c.totalAssigned}</span>
                      </div>
                      <div className="rounded-lg bg-white border border-slate-200 p-2">
                        <span className="block text-emerald-700">Completed</span>
                        <span className="font-bold text-emerald-700 text-sm">{c.completedCount}</span>
                      </div>
                      <div className="rounded-lg bg-white border border-slate-200 p-2">
                        <span className="block text-amber-700">Pending</span>
                        <span className="font-bold text-amber-700 text-sm">{c.pendingCount}</span>
                      </div>
                    </div>
                  </div>

                  {/* Individual Requirement Checklist */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Individual Checklist
                      </h4>
                      <Link href="/agency/freelancers" className="text-xs font-medium text-blue-600 hover:underline">
                        Manage →
                      </Link>
                    </div>
                    {c.checklist.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {item.completed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                          )}
                          <span className="truncate font-medium text-slate-900">{item.assignmentTitle}</span>
                        </div>
                        <Badge variant={item.completed ? "success" : "default"}>{item.status}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
