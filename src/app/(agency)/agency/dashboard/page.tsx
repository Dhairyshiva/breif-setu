"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Circle, FolderKanban, RefreshCw, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { MetricCard } from "@/components/shared/MetricCard";
import { ErrorState, LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { getDemoRole, loadDemoState } from "@/lib/demo/store";
import type { CollaboratorProgressSummary } from "@/app/api/collaborators/progress/route";
import type { Project } from "@/types";

export default function AgencyDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [collaborators, setCollaborators] = useState<CollaboratorProgressSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const projs = await api.getProjects();
      setProjects(projs);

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
            missingItems: ds.missingInfo
              .filter((m) => m.status === "open")
              .map((m) => ({
                id: m.id,
                projectId: m.projectId,
                projectTitle: m.projectTitle,
                assignmentTitle: m.assignmentTitle ?? "Brief Requirement",
                field: m.field,
                reason: m.whyRequired,
              })),
          },
        ]);
      } else {
        const cRes = await fetch("/api/collaborators/progress", {
          credentials: "include",
          cache: "no-store",
        });
        if (cRes.ok) {
          const cJson = await cRes.json();
          setCollaborators(cJson?.data ?? []);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh agency dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  return (
    <AppShell
      role="agency"
      title="Agency Dashboard"
      subtitle="Collaborator Checklists, AI Briefs & Talent Pipeline"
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
            <MetricCard label="Active Collaborators" value={collaborators.length} hint="Individual checklists" icon={Users} />
            <MetricCard
              label="Completed Requirements"
              value={collaborators.reduce((acc, c) => acc + c.completedCount, 0)}
              hint="Across collaborators"
              icon={CheckCircle2}
            />
            <MetricCard
              label="Pending Requirements"
              value={collaborators.reduce((acc, c) => acc + c.pendingCount, 0)}
              hint="Tracked per person"
              icon={Award}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2 items-stretch">
            {/* Collaborator-wise Missing Information & Individual Checklists */}
            <Card className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Collaborator Checklists &amp; Missing Info</CardTitle>
                <Link href="/agency/progress" className="text-xs font-medium text-blue-600 hover:underline">
                  Progress Graphs →
                </Link>
              </CardHeader>
              <CardContent className="space-y-4 flex-1">
                {collaborators.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No collaborator assignments yet. Create a project and assign a freelancer to see their checklist.
                  </p>
                ) : (
                  collaborators.map((c) => (
                    <div key={c.collaboratorId} className="rounded-xl border border-slate-200 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900">{c.collaboratorName}</h4>
                          <p className="text-xs text-slate-500">
                            {c.completedCount}/{c.totalAssigned} requirements completed
                          </p>
                        </div>
                        <Badge variant={c.completionPercentage === 100 ? "success" : "blue"}>
                          {c.completionPercentage}% • {c.progressStatus}
                        </Badge>
                      </div>

                      <div className="space-y-1.5">
                        {c.checklist.map((item) => (
                          <div key={item.id} className="flex items-start gap-2 text-xs">
                            {item.completed ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <span className={item.completed ? "line-through text-slate-400" : "text-slate-800 font-medium"}>
                                {item.assignmentTitle}
                              </span>
                              <span className="text-slate-500"> ({item.projectTitle})</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {c.missingItems.length > 0 && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs space-y-1">
                          <p className="font-semibold text-amber-900">
                            Missing for {c.collaboratorName}:
                          </p>
                          {c.missingItems.map((m) => (
                            <p key={m.id} className="text-amber-800">
                              • <strong>{m.field}</strong> ({m.assignmentTitle}): {m.reason}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* AI Project Briefs */}
            <Card className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>AI Project Briefs</CardTitle>
                <Link href="/agency/projects/new" className="text-xs font-medium text-blue-600 hover:underline">
                  New brief →
                </Link>
              </CardHeader>
              <CardContent className="grid gap-3 flex-1">
                {projects.length === 0 ? (
                  <p className="text-sm text-slate-500">No projects created yet.</p>
                ) : (
                  projects.map((p) => (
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
