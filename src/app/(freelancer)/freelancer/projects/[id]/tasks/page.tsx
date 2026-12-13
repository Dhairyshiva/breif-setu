"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Circle, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

const STATUS_OPTIONS = [
  { value: "todo", label: "Pending", variant: "default" as const },
  { value: "in_progress", label: "In Progress", variant: "blue" as const },
  { value: "review", label: "Under Review", variant: "warning" as const },
  { value: "done", label: "Completed", variant: "success" as const },
];

export default function FreelancerTaskChecklistPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";
  const [tasks, setTasks] = useState<Array<{ id: string; title: string; assignee: string; dueDate: string; status: string; priority: string }>>([]);
  const [projectTitle, setProjectTitle] = useState("Project Assignments");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (projectId !== "proj-1") {
        const res = await fetch(`/api/projects/${projectId}/tasks`, { credentials: "include", cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          const rows = json?.data ?? [];
          setTasks(
            rows.map((t: any) => ({
              id: t.id,
              title: t.title,
              assignee: "Assigned to you",
              dueDate: t.due_date ? String(t.due_date).slice(0, 10) : "TBD",
              status: t.status || "todo",
              priority: t.priority || "medium",
            }))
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
          assignee: t.assignee,
          dueDate: t.dueDate,
          status: t.completed ? "done" : "todo",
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

  const updateStatus = async (id: string, status: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    if (projectId !== "proj-1") {
      await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }).catch(() => null);
    }
  };

  return (
    <AppShell
      role="freelancer"
      title="Assignments & Tasks"
      subtitle={projectTitle}
      actions={
        <Button size="sm" variant="outline" onClick={loadTasks} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      }
    >
      {error && <ErrorState message={error} onRetry={loadTasks} />}
      {loading ? (
        <LoadingState rows={3} />
      ) : (
        <Card>
          <CardContent className="divide-y divide-slate-100 p-0">
            {tasks.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">No assignments yet for this project.</p>
            ) : (
              tasks.map((task) => {
                const st = STATUS_OPTIONS.find((s) => s.value === task.status) ?? STATUS_OPTIONS[0];
                return (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      {task.status === "done" ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-400 shrink-0" />
                      )}
                      <div>
                        <p className={`text-sm font-medium ${task.status === "done" ? "line-through text-slate-400" : "text-slate-900"}`}>
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500">{task.assignee} • Due {task.dueDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={task.priority === "high" ? "warning" : "default"}>
                        {task.priority}
                      </Badge>
                      <Badge variant={st.variant}>{st.label}</Badge>
                      <select
                        value={task.status}
                        onChange={(e) => updateStatus(task.id, e.target.value)}
                        className="rounded border border-slate-200 px-2 py-1 text-xs"
                      >
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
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
