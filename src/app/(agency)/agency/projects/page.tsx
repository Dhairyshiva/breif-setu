"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, FolderKanban, Plus, RefreshCw, Sparkles, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { InviteFreelancerPopover } from "@/components/shared/InviteFreelancerPopover";
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Project } from "@/types";

const PROJECT_STATUSES = ["all", "attention", "draft", "active", "completed"] as const;

const STATUS_LABEL: Record<string, string> = {
  all: "All Projects",
  attention: "Needs attention",
  draft: "Draft",
  active: "Active",
  completed: "Completed",
};

export default function AgencyProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await api.getProjects();
      setProjects(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    const value = new URLSearchParams(location.search).get("filter");
    if (value && PROJECT_STATUSES.some((st) => st === value)) setFilter(value);
  }, []);
  const filtered =
    filter === "all"
      ? projects
      : projects.filter((p) =>
          filter === "attention" ? Boolean(p.brief?.missingFields?.length) : p.status === filter || (filter === "active" && String(p.status) === "in_review"),
        );

  return (
    <AppShell
      role="agency"
      title="Projects"
      subtitle="Create projects, assign freelancers, track deliverables, and manage structured briefs"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadProjects} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <InviteFreelancerPopover onInvited={(msg) => setNotice(msg)} />
          <Link href="/agency/projects/new">
            <Button size="sm">
              <Plus className="h-3.5 w-3.5" /> New Project
            </Button>
          </Link>
        </div>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6">
          {notice && <SuccessBanner message={notice} />}
          {error && <ErrorState message={error} onRetry={loadProjects} />}

          <div className="flex flex-wrap gap-2">
            {PROJECT_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filter === st
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-900/50 text-slate-300 border border-slate-700/50 hover:bg-slate-800"
                }`}
              >
                {STATUS_LABEL[st]}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No projects in this view"
              description="Create a new project and structure its brief with the AI Brief Editor."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => {
                const doneTasks = p.tasks.filter((t) => t.completed).length;
                const totalTasks = p.tasks.length;
                const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : p.progress;

                return (
                  <Card key={p.id} className="flex flex-col justify-between">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/agency/projects/${p.id}`}
                          className="text-base font-bold text-slate-900 hover:text-indigo-500 transition-colors line-clamp-2"
                        >
                          {p.title}
                        </Link>
                        <Badge
                          variant={
                            p.status === "completed"
                              ? "success"
                              : p.brief?.missingFields?.length
                                ? "warning"
                                : "blue"
                          }
                        >
                          {STATUS_LABEL[p.status] || p.status}
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-2">
                        {p.brief?.overview || "No project brief overview yet."}
                      </p>

                      <div className="space-y-1.5 text-xs text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span>{p.freelancerName || p.tasks[0]?.assignee || "Awaiting assignment"}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>Due {p.dueDate || "TBD"}</span>
                          {p.updatedAt && <span>Updated {new Date(p.updatedAt).toLocaleDateString()}</span>}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                          <span>Progress</span>
                          <span>
                            {pct}% ({doneTasks}/{totalTasks} tasks)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-cyan-400 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-700/30 gap-2">
                        <Link href={`/agency/projects/${p.id}/brief`}>
                          <Button size="sm" variant="outline">
                            <Sparkles className="h-3.5 w-3.5" /> Brief
                          </Button>
                        </Link>
                        <Link href={`/agency/projects/${p.id}`}>
                          <Button size="sm">
                            <FolderKanban className="h-3.5 w-3.5" /> Open Project
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
