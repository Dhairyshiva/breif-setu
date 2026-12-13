"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "blue" | "warning" | "success" }> = {
  todo: { label: "Pending", variant: "default" },
  in_progress: { label: "In Progress", variant: "blue" },
  review: { label: "Under Review", variant: "warning" },
  done: { label: "Completed", variant: "success" },
};

export default function AgencyFreelancersPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [freelancers, setFreelancers] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [tasks, setTasks] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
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
      const projId = selectedProjectId || pList[0]?.id || "";
      if (projId) {
        setSelectedProjectId(projId);
        const tRes = await fetch(`/api/projects/${projId}/tasks`, { credentials: "include", cache: "no-store" });
        const tJson = tRes.ok ? await tRes.json() : { data: [] };
        setTasks(tJson.data ?? []);
      }
    } catch {
      setError("Failed to load assignments.");
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !title.trim()) return;
    setError(null);
    const res = await fetch(`/api/projects/${selectedProjectId}/tasks`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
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
    setDueDate("");
    setNotice("Assignment created and linked to project.");
    loadData();
  };

  const handleStatusChange = async (taskId: string, status: string) => {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    }
  };

  return (
    <AppShell
      role="agency"
      title="Assignment Management"
      subtitle="Organize tasks, owners, deadlines, and progress across your projects"
      actions={
        <Button size="sm" variant="outline" onClick={loadData} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6">
          {notice && <SuccessBanner message={notice} />}
          {error && <ErrorState message={error} onRetry={loadData} />}

          <Card>
            <CardHeader>
              <CardTitle>Create Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAssignment} className="grid gap-3 sm:grid-cols-5">
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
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
                      const st = STATUS_LABELS[t.status] ?? STATUS_LABELS.todo;
                      return (
                        <tr key={t.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3.5 font-medium text-slate-900">{t.title}</td>
                          <td className="px-5 py-3.5 capitalize text-slate-600">{t.priority}</td>
                          <td className="px-5 py-3.5 text-slate-600">
                            {t.due_date ? String(t.due_date).slice(0, 10) : "TBD"}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <Badge variant={st.variant}>{st.label}</Badge>
                              <select
                                value={t.status}
                                onChange={(e) => handleStatusChange(t.id, e.target.value)}
                                className="rounded border border-slate-200 px-2 py-1 text-xs"
                              >
                                <option value="todo">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="review">Under Review</option>
                                <option value="done">Completed</option>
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
