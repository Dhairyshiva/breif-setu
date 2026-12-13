"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import {
  WORKFLOW_STATUS_META,
  stripStagePrefix,
  toDbTaskUpdate,
  toWorkflowStatus,
  type WorkflowStatus,
} from "@/lib/tasks/status";

export default function AgencyFreelancersPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [freelancers, setFreelancers] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const selectedProjectRef = useRef("");
  const [tasks, setTasks] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTasksForProject = useCallback(async (projectId: string) => {
    if (!projectId) {
      setTasks([]);
      return;
    }
    const tRes = await fetch(`/api/projects/${projectId}/tasks`, { credentials: "include", cache: "no-store" });
    const tJson = tRes.ok ? await tRes.json() : { data: [] };
    setTasks(tJson.data ?? []);
  }, []);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [pRes, fRes] = await Promise.all([
        fetch("/api/projects", { credentials: "include", cache: "no-store" }),
        fetch("/api/freelancers", { credentials: "include", cache: "no-store" }),
      ]);
      const pJson = pRes.ok ? await pRes.json() : { data: [] };
      const fJson = fRes.ok ? await fRes.json() : { data: [] };
      const pList = pJson.data ?? [];
      setProjects(pList);
      setFreelancers(fJson.data ?? []);
      const projId = selectedProjectRef.current || pList[0]?.id || "";
      if (projId) {
        selectedProjectRef.current = projId;
        setSelectedProjectId(projId);
        await loadTasksForProject(projId);
      }
    } catch {
      setError("Failed to load assignments.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadTasksForProject]);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const handleProjectSelect = async (projId: string) => {
    selectedProjectRef.current = projId;
    setSelectedProjectId(projId);
    await loadTasksForProject(projId);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !title.trim()) return;
    setError(null);
    const initialStatus: WorkflowStatus = assigneeId ? "assigned" : "pending";
    const dbPayload = toDbTaskUpdate(initialStatus, description.trim());
    const res = await fetch(`/api/projects/${selectedProjectId}/tasks`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: dbPayload.description,
        status: dbPayload.status,
        priority,
        assigneeId: assigneeId || null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j?.error?.message ?? "Could not create assignment.");
      return;
    }
    setTitle("");
    setDescription("");
    setDueDate("");
    setNotice("Assignment created and linked to project.");
    loadTasksForProject(selectedProjectId);
  };

  const handleStatusChange = async (task: any, nextStatus: WorkflowStatus) => {
    const dbUpdate = toDbTaskUpdate(nextStatus, task.description);
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dbUpdate),
    });
    if (res.ok) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, ...dbUpdate } : t))
      );
    }
  };

  return (
    <AppShell
      role="agency"
      title="Assignment Management"
      subtitle="Create, assign, and track tasks across all 6 workflow stages"
      actions={
        <Button size="sm" variant="outline" onClick={() => loadData(true)} disabled={refreshing}>
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6">
          {notice && <SuccessBanner message={notice} />}
          {error && <ErrorState message={error} onRetry={() => loadData(true)} />}

          <Card>
            <CardHeader>
              <CardTitle>Create Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAssignment} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-5">
                  <select
                    value={selectedProjectId}
                    onChange={(e) => handleProjectSelect(e.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select project...</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                  <Input
                    placeholder="Task / deliverable title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Assign member...</option>
                    {freelancers.map((f) => (
                      <option key={f.user_id} value={f.user_id}>
                        {f.users?.full_name || f.users?.email}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="rounded-lg border border-slate-200 px-2 py-2 text-sm"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                    <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                  </div>
                  <Button type="submit" disabled={!selectedProjectId}>
                    <Plus className="h-4 w-4" /> Assign
                  </Button>
                </div>
                <Textarea
                  rows={2}
                  placeholder="Task requirements and acceptance details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Assignment</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Due Date</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tasks.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-6 text-center text-slate-500">
                        No assignments for this project yet. Create one above.
                      </td>
                    </tr>
                  ) : (
                    tasks.map((t) => {
                      const wf = toWorkflowStatus(t);
                      const st = WORKFLOW_STATUS_META[wf];
                      const cleanDesc = stripStagePrefix(t.description);
                      return (
                        <tr key={t.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-slate-900">{t.title}</p>
                            {cleanDesc && <p className="text-xs text-slate-500 mt-0.5">{cleanDesc}</p>}
                          </td>
                          <td className="px-5 py-3.5 capitalize text-slate-600">{t.priority}</td>
                          <td className="px-5 py-3.5 text-slate-600">
                            {t.due_date ? String(t.due_date).slice(0, 10) : "TBD"}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <Badge variant={st.variant === "danger" ? "warning" : st.variant}>{st.label}</Badge>
                              <select
                                value={wf}
                                onChange={(e) => handleStatusChange(t, e.target.value as WorkflowStatus)}
                                className="rounded border border-slate-200 px-2 py-1 text-xs"
                              >
                                {Object.entries(WORKFLOW_STATUS_META).map(([k, v]) => (
                                  <option key={k} value={k}>{v.label}</option>
                                ))}
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
