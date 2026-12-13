"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Circle, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import {
  LIFECYCLE_STATUS_META,
  parseTaskDescription,
  type AssignmentLifecycleStatus,
} from "@/lib/workflow/models";

const FREELANCER_ALLOWED_STATUSES: AssignmentLifecycleStatus[] = [
  "accepted",
  "in_progress",
  "submitted",
  "under_review",
];

export default function FreelancerTaskChecklistPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";
  const [tasks, setTasks] = useState<
    Array<{
      id: string;
      title: string;
      description: string;
      assignee: string;
      dueDate: string;
      lifecycleStatus: AssignmentLifecycleStatus;
      priority: string;
      reviewComments?: string;
    }>
  >([]);
  const [projectTitle, setProjectTitle] = useState("Project Assignments");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const proj = ds.projects.find((p) => p.id === projectId) ?? ds.projects[0];
        setProjectTitle(proj?.title ?? "Demo Project");
        setTasks(
          ds.assignments
            .filter((a) => !proj || a.projectId === proj.id)
            .map((a) => ({
              id: a.id,
              title: a.title,
              description: a.description,
              assignee: a.assigneeName,
              dueDate: a.deadline,
              lifecycleStatus: a.lifecycleStatus,
              priority: a.priority,
              reviewComments: a.reviewComments,
            }))
        );
        setLoading(false);
        return;
      }

      if (projectId !== "proj-1") {
        const res = await fetch(`/api/projects/${projectId}/tasks`, {
          credentials: "include",
          cache: "no-store",
        });
        if (res.ok) {
          const json = await res.json();
          const rows = json?.data ?? [];
          setTasks(
            rows.map((t: any) => {
              const { text, meta } = parseTaskDescription(t.description);
              return {
                id: t.id,
                title: t.title,
                description: t.cleanDescription ?? text,
                assignee: "Assigned to you",
                dueDate: t.due_date ? String(t.due_date).slice(0, 10) : "Not set",
                lifecycleStatus: meta.lifecycleStatus ?? "pending_acceptance",
                priority: t.priority || "medium",
                reviewComments: meta.reviewComments,
              };
            })
          );
          setLoading(false);
          return;
        }
      }

      const p = await api.getProject(projectId);
      setProjectTitle(p.title);
      setTasks(
        p.tasks.map((t) => ({
          id: t.id,
          title: t.title,
          description: "",
          assignee: t.assignee,
          dueDate: t.dueDate,
          lifecycleStatus: t.completed ? "completed" : "accepted",
          priority: t.priority,
        }))
      );
    } catch {
      setError("Failed to load project assignments.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const updateStatus = async (taskId: string, nextStatus: AssignmentLifecycleStatus) => {
    setNotice(null);
    setError(null);
    const target = tasks.find((t) => t.id === taskId);

    if (getDemoRole()) {
      const ds = loadDemoState();
      ds.assignments = ds.assignments.map((a) =>
        a.id === taskId ? { ...a, lifecycleStatus: nextStatus } : a
      );
      saveDemoState(ds);
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, lifecycleStatus: nextStatus } : t))
      );
      setNotice(`Updated status to ${LIFECYCLE_STATUS_META[nextStatus].label} (Demo Mode).`);
      return;
    }

    if (projectId !== "proj-1") {
      if (nextStatus === "under_review" || nextStatus === "submitted") {
        const res = await fetch("/api/reviews", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taskId,
            action: "mark_for_review",
            reviewComments: `Freelancer marked work as ${LIFECYCLE_STATUS_META[nextStatus].label}.`,
          }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          setError(j?.error?.message ?? "Failed to mark for review.");
          return;
        }
      } else {
        const res = await fetch(`/api/tasks/${taskId}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: LIFECYCLE_STATUS_META[nextStatus].dbStatus }),
        });
        if (!res.ok) {
          setError("Failed to update status.");
          return;
        }
      }
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, lifecycleStatus: nextStatus } : t))
      );
      setNotice(`Saved status: ${LIFECYCLE_STATUS_META[nextStatus].label}${target ? ` for ${target.title}` : ""}.`);
    }
  };

  return (
    <AppShell
      role="freelancer"
      title="Assignments & Lifecycle"
      subtitle={projectTitle}
      actions={
        <Button size="sm" variant="outline" onClick={loadTasks} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      }
    >
      {error && <ErrorState message={error} onRetry={loadTasks} />}
      {notice && <SuccessBanner message={notice} />}
      {loading ? (
        <LoadingState rows={3} />
      ) : (
        <Card>
          <CardContent className="divide-y divide-slate-100 p-0">
            {tasks.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">No assignments yet for this project.</p>
            ) : (
              tasks.map((task) => {
                const st = LIFECYCLE_STATUS_META[task.lifecycleStatus] ?? LIFECYCLE_STATUS_META.pending_acceptance;
                return (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="flex items-start gap-3">
                      {task.lifecycleStatus === "completed" || task.lifecycleStatus === "approved" ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-slate-900">{task.title}</p>
                        {task.description && (
                          <p className="text-xs text-slate-500 mt-0.5">{task.description}</p>
                        )}
                        {task.reviewComments && (
                          <p className="text-xs text-amber-700 mt-1">Review note: {task.reviewComments}</p>
                        )}
                        <p className="text-xs text-slate-500 mt-0.5">{task.assignee} • Due {task.dueDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={task.priority === "high" ? "warning" : "default"}>
                        {task.priority}
                      </Badge>
                      <Badge variant={st.variant}>{st.label}</Badge>
                      <select
                        value={
                          FREELANCER_ALLOWED_STATUSES.includes(task.lifecycleStatus)
                            ? task.lifecycleStatus
                            : "in_progress"
                        }
                        onChange={(e) => updateStatus(task.id, e.target.value as AssignmentLifecycleStatus)}
                        className="rounded border border-slate-200 px-2 py-1 text-xs"
                      >
                        {FREELANCER_ALLOWED_STATUSES.map((k) => (
                          <option key={k} value={k}>{LIFECYCLE_STATUS_META[k].label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      )}
    </AppShell>
  );
}
