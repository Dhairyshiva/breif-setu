"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, ClipboardCheck, Edit3, History, Plus, RefreshCw, Save } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import {
  LIFECYCLE_STATUS_META,
  type AssignmentLifecycleStatus,
  type ReviewHistoryEntry,
} from "@/lib/workflow/models";

export default function AgencyFreelancersPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [freelancers, setFreelancers] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const selectedProjectRef = useRef("");
  const [assignments, setAssignments] = useState<any[]>([]);

  // Create form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deliverablesInput, setDeliverablesInput] = useState("");
  const [evaluationCriteria, setEvaluationCriteria] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [dueDate, setDueDate] = useState("");

  // Review & Edit drawer state
  const [activeReview, setActiveReview] = useState<any | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDeliverables, setEditDeliverables] = useState("");
  const [editCriteria, setEditCriteria] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [reviewComments, setReviewComments] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        setProjects(ds.projects);
        setSelectedProjectId(ds.projects[0]?.id ?? "");
        setAssignments(
          ds.assignments.map((a) => ({
            id: a.id,
            project_id: a.projectId,
            projectTitle: a.projectTitle,
            title: a.title,
            cleanDescription: a.description,
            priority: a.priority,
            due_date: a.deadline,
            meta: {
              lifecycleStatus: a.lifecycleStatus,
              deliverables: a.deliverables,
              evaluationCriteria: a.evaluationCriteria,
              reviewComments: a.reviewComments,
              reviewedBy: a.reviewedBy,
              reviewedAt: a.reviewedAt,
              reviewHistory: a.reviewHistory,
              missingChecklist: [],
            },
          }))
        );
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const [pRes, fRes, rRes] = await Promise.all([
        fetch("/api/projects", { credentials: "include", cache: "no-store" }),
        fetch("/api/freelancers", { credentials: "include", cache: "no-store" }),
        fetch("/api/reviews", { credentials: "include", cache: "no-store" }),
      ]);
      const pJson = pRes.ok ? await pRes.json() : { data: [] };
      const fJson = fRes.ok ? await fRes.json() : { data: [] };
      const rJson = rRes.ok ? await rRes.json() : { data: [] };
      const pList = pJson.data ?? [];
      setProjects(pList);
      setFreelancers(fJson.data ?? []);
      setAssignments(rJson.data ?? []);

      if (!selectedProjectRef.current && pList[0]?.id) {
        selectedProjectRef.current = pList[0].id;
        setSelectedProjectId(pList[0].id);
      }
    } catch {
      setError("Failed to load assignments and reviews.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const openReviewEditor = (item: any) => {
    setActiveReview(item);
    setEditTitle(item.title ?? "");
    setEditDesc(item.cleanDescription ?? "");
    setEditDeliverables((item.meta?.deliverables ?? []).join(", "));
    setEditCriteria(item.meta?.evaluationCriteria ?? "");
    setEditDueDate(item.due_date ? String(item.due_date).slice(0, 10) : "");
    setReviewComments(item.meta?.reviewComments ?? "");
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !title.trim()) return;
    setError(null);
    setNotice(null);

    if (getDemoRole()) {
      const ds = loadDemoState();
      const newA = {
        id: `demo-task-${Date.now()}`,
        projectId: selectedProjectId,
        projectTitle: ds.projects[0]?.title ?? "Demo Project",
        title: title.trim(),
        description: description.trim(),
        assigneeName: ds.freelancerProfile.name,
        responsibilities: ["Execute assignment deliverables"],
        requiredSkills: ds.freelancerProfile.skills,
        deliverables: deliverablesInput ? deliverablesInput.split(",").map((s) => s.trim()) : [],
        submissionInstructions: "Mark submitted when ready.",
        evaluationCriteria: evaluationCriteria || "Meets brief acceptance criteria",
        deadline: dueDate || "2026-12-30",
        priority,
        lifecycleStatus: "pending_acceptance" as const,
        reviewHistory: [],
      };
      ds.assignments.unshift(newA);
      saveDemoState(ds);
      setTitle("");
      setDescription("");
      setNotice("Assignment created in Demo Mode.");
      loadData(true);
      return;
    }

    const res = await fetch(`/api/projects/${selectedProjectId}/tasks`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        priority,
        assigneeId: assigneeId || null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        deliverables: deliverablesInput
          ? deliverablesInput.split(",").map((s) => s.trim()).filter(Boolean)
          : undefined,
        evaluationCriteria: evaluationCriteria || undefined,
      }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j?.error?.message ?? "Could not create assignment.");
      return;
    }
    setTitle("");
    setDescription("");
    setDeliverablesInput("");
    setEvaluationCriteria("");
    setDueDate("");
    setNotice("Assignment created, linked to project, and notification sent.");
    loadData(true);
  };

  const handleReviewAction = async (
    action: "mark_for_review" | "save_edits" | "request_revision" | "approve" | "complete"
  ) => {
    if (!activeReview) return;
    setSavingReview(true);
    setError(null);
    setNotice(null);

    try {
      const deliverables = editDeliverables
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      if (getDemoRole()) {
        const ds = loadDemoState();
        const now = new Date().toISOString().slice(0, 10);
        const nextStatus: AssignmentLifecycleStatus =
          action === "mark_for_review"
            ? "under_review"
            : action === "request_revision"
            ? "revision_required"
            : action === "approve"
            ? "approved"
            : action === "complete"
            ? "completed"
            : activeReview.meta.lifecycleStatus;
        ds.assignments = ds.assignments.map((a) => {
          if (a.id !== activeReview.id) return a;
          const hist: ReviewHistoryEntry = {
            id: `rev-${Date.now()}`,
            status: nextStatus === "revision_required" || nextStatus === "approved" || nextStatus === "completed" ? nextStatus : "under_review",
            reviewerId: "demo-agency",
            reviewerName: ds.agencyProfile.name,
            reviewedAt: now,
            comments: reviewComments || `Updated via ${action}`,
            missingItems: [],
          };
          return {
            ...a,
            title: editTitle,
            description: editDesc,
            deliverables,
            evaluationCriteria: editCriteria,
            deadline: editDueDate || a.deadline,
            lifecycleStatus: nextStatus,
            reviewComments,
            reviewedBy: ds.agencyProfile.name,
            reviewedAt: now,
            reviewHistory: [hist, ...a.reviewHistory],
          };
        });
        saveDemoState(ds);
        setNotice("Review changes saved in Demo Mode.");
        setActiveReview(null);
        await loadData(true);
        return;
      }

      const res = await fetch("/api/reviews", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: activeReview.id,
          action,
          title: editTitle,
          description: editDesc,
          deliverables,
          evaluationCriteria: editCriteria,
          dueDate: editDueDate || null,
          reviewComments,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message ?? "Failed to save review to database.");
      }

      setNotice("Confirmed: Review status, edits, and history saved to Supabase.");
      const updated = json.data;
      setActiveReview({
        ...activeReview,
        ...updated.task,
        cleanDescription: updated.cleanDescription,
        meta: updated.meta,
      });
      await loadData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save review.");
    } finally {
      setSavingReview(false);
    }
  };

  return (
    <AppShell
      role="agency"
      title="Assignments & Review Center"
      subtitle="Create assignments, mark for review, inspect missing checklists, and preserve review history"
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
              <CardTitle>Create Project Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAssignment} className="space-y-4">
                <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
                  <div className="min-w-0">
                    <label className="mb-1 block text-xs font-medium text-slate-600">Project</label>
                    <select
                      value={selectedProjectId}
                      onChange={(e) => {
                        selectedProjectRef.current = e.target.value;
                        setSelectedProjectId(e.target.value);
                      }}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                    >
                      <option value="">Select project...</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="mb-1 block text-xs font-medium text-slate-600">Assignment Title</label>
                    <Input
                      placeholder="Assignment title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="mb-1 block text-xs font-medium text-slate-600">Freelancer</label>
                    <select
                      value={assigneeId}
                      onChange={(e) => setAssigneeId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                    >
                      <option value="">Assign freelancer...</option>
                      {freelancers.map((f) => (
                        <option key={f.user_id} value={f.user_id}>
                          {f.users?.full_name || f.users?.email}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2 min-w-0">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Priority</label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as any)}
                        className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-sm"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Deadline</label>
                      <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                    </div>
                  </div>
                </div>
                <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                  <Input
                    placeholder="Deliverables (comma-separated)"
                    value={deliverablesInput}
                    onChange={(e) => setDeliverablesInput(e.target.value)}
                  />
                  <Input
                    placeholder="Evaluation / testing criteria"
                    value={evaluationCriteria}
                    onChange={(e) => setEvaluationCriteria(e.target.value)}
                  />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <div className="flex-1">
                    <Textarea
                      rows={2}
                      placeholder="Full assignment description & responsibilities..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  <Button type="submit" disabled={!selectedProjectId} className="shrink-0 h-10 px-5">
                    <Plus className="h-4 w-4" /> Create Assignment
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Assignment &amp; Project</th>
                    <th className="px-5 py-3">Deadline</th>
                    <th className="px-5 py-3">Lifecycle Status</th>
                    <th className="px-5 py-3">Missing Items</th>
                    <th className="px-5 py-3">Review Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                        No assignments yet. Create one above.
                      </td>
                    </tr>
                  ) : (
                    assignments.map((a) => {
                      const stKey: AssignmentLifecycleStatus = a.meta?.lifecycleStatus ?? "pending_acceptance";
                      const st = LIFECYCLE_STATUS_META[stKey] ?? LIFECYCLE_STATUS_META.pending_acceptance;
                      const missingCount = (a.meta?.missingChecklist ?? []).length;
                      return (
                        <tr key={a.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-slate-900">{a.title}</p>
                            <p className="text-xs text-slate-500">{a.projectTitle} • {a.priority} priority</p>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">
                            {a.due_date ? String(a.due_date).slice(0, 10) : "Missing"}
                          </td>
                          <td className="px-5 py-3.5">
                            <Badge variant={st.variant}>{st.label}</Badge>
                          </td>
                          <td className="px-5 py-3.5">
                            <Badge variant={missingCount > 0 ? "warning" : "success"}>
                              {missingCount > 0 ? `${missingCount} Missing` : "Complete"}
                            </Badge>
                          </td>
                          <td className="px-5 py-3.5">
                            <Button size="sm" variant="outline" onClick={() => openReviewEditor(a)}>
                              <ClipboardCheck className="h-3.5 w-3.5" />
                              Mark for Review / Edit
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {activeReview && (
            <Card className="border-indigo-300">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Edit3 className="h-4 w-4 text-indigo-600" />
                    Review &amp; Edit Assignment: {activeReview.title}
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-1">
                    Last reviewed: {activeReview.meta?.reviewedAt ? String(activeReview.meta.reviewedAt).slice(0, 16).replace("T", " ") : "Not reviewed yet"}
                    {activeReview.meta?.reviewedBy ? ` by ${activeReview.meta.reviewedBy}` : ""}
                  </p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setActiveReview(null)}>Close</Button>
              </CardHeader>
              <CardContent className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-slate-700">Title</label>
                    <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-700">Description &amp; Requirements</label>
                    <Textarea rows={3} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-slate-700">Deliverables (comma-separated)</label>
                      <Input value={editDeliverables} onChange={(e) => setEditDeliverables(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-700">Deadline</label>
                      <Input type="date" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-700">Evaluation Criteria</label>
                    <Input value={editCriteria} onChange={(e) => setEditCriteria(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-700">Review Comments</label>
                    <Textarea
                      rows={2}
                      placeholder="Add constructive review feedback or missing info notes..."
                      value={reviewComments}
                      onChange={(e) => setReviewComments(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button size="sm" disabled={savingReview} onClick={() => handleReviewAction("save_edits")}>
                      <Save className="h-3.5 w-3.5" /> Save Changes
                    </Button>
                    <Button size="sm" variant="outline" disabled={savingReview} onClick={() => handleReviewAction("mark_for_review")}>
                      Mark for Review
                    </Button>
                    <Button size="sm" variant="outline" disabled={savingReview} onClick={() => handleReviewAction("request_revision")}>
                      Request Revision
                    </Button>
                    <Button size="sm" variant="outline" disabled={savingReview} onClick={() => handleReviewAction("approve")}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button size="sm" variant="secondary" disabled={savingReview} onClick={() => handleReviewAction("complete")}>
                      Complete
                    </Button>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="rounded-lg border border-slate-200 p-3.5 space-y-2">
                    <h4 className="text-xs font-semibold uppercase text-slate-500">
                      Detected Missing Information Checklist
                    </h4>
                    {(activeReview.meta?.missingChecklist ?? []).length === 0 ? (
                      <p className="text-xs text-emerald-700">No missing items detected on this assignment.</p>
                    ) : (
                      (activeReview.meta?.missingChecklist ?? []).map((m: any, idx: number) => (
                        <div key={idx} className="text-xs border-b border-slate-100 pb-2 last:border-0">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">{m.field}</span>
                            <Badge variant={m.tier === "mandatory" ? "warning" : "default"}>{m.tier}</Badge>
                          </div>
                          <p className="text-slate-500 mt-0.5">{m.reason}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-200 p-3.5 space-y-2 max-h-60 overflow-y-auto">
                    <h4 className="text-xs font-semibold uppercase text-slate-500 flex items-center gap-1.5">
                      <History className="h-3.5 w-3.5" /> Review History
                    </h4>
                    {(activeReview.meta?.reviewHistory ?? []).length === 0 ? (
                      <p className="text-xs text-slate-500">No previous review entries yet.</p>
                    ) : (
                      (activeReview.meta?.reviewHistory ?? []).map((h: ReviewHistoryEntry) => (
                        <div key={h.id} className="rounded bg-slate-50 p-2 text-xs space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">{h.reviewerName}</span>
                            <Badge variant="blue">{h.status}</Badge>
                          </div>
                          <p className="text-slate-600">{h.comments}</p>
                          <p className="text-[10px] text-slate-400">{String(h.reviewedAt).slice(0, 16).replace("T", " ")}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}
