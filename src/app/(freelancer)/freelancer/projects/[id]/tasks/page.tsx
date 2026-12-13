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
import {
  WORKFLOW_STATUS_META,
  stripStagePrefix,
  toDbTaskUpdate,
  toWorkflowStatus,
  type WorkflowStatus,
} from "@/lib/tasks/status";

export default function FreelancerTaskChecklistPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";
  const [tasks, setTasks] = useState<
    Array<{ id: string; title: string; description: string; assignee: string; dueDate: string; workflowStatus: WorkflowStatus; priority: string }>
  >([]);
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
              description: stripStagePrefix(t.description),
              assignee: "Assigned to you",
              dueDate: t.due_date ? String(t.due_date).slice(0, 10) : "TBD",
              workflowStatus: toWorkflowStatus(t),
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
          description: "",
          assignee: t.assignee,
          dueDate: t.dueDate,
          workflowStatus: t.completed ? "completed" : "assigned",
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

  const updateStatus = async (taskId: string, nextStatus: WorkflowStatus) => {
    const target = tasks.find((t) => t.id === taskId);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, workflowStatus: nextStatus } : t))
    );
    if (projectId !== "proj-1") {
      const dbUpdate = toDbTaskUpdate(nextStatus, target?.description);
      await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dbUpdate),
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
                const st = WORKFLOW_STATUS_META[task.workflowStatus];
                return (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      {task.workflowStatus === "completed" ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-400 shrink-0" />
                      )}
                      <div>
                        <p className={`text-sm font-medium ${task.workflowStatus === "completed" ? "line-through text-slate-400" : "text-slate-900"}`}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-slate-500 mt-0.5">{task.description}</p>
                        )}
                        <p className="text-xs text-slate-500">{task.assignee} • Due {task.dueDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={task.priority === "high" ? "warning" : "default"}>
                        {task.priority}
                      </Badge>
                      <Badge variant={st.variant === "danger" ? "warning" : st.variant}>{st.label}</Badge>
                      <select
                        value={task.workflowStatus}
                        onChange={(e) => updateStatus(task.id, e.target.value as WorkflowStatus)}
                        className="rounded border border-slate-200 px-2 py-1 text-xs"
                      >
                        {Object.entries(WORKFLOW_STATUS_META).map(([k, v]) => (
                          <option key={k} value={k}>{v.label}</option>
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
