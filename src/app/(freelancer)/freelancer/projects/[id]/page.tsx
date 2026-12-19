"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckSquare, ClipboardCheck, RefreshCw, Send, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import { LIFECYCLE_STATUS_META, type AssignmentLifecycleStatus } from "@/lib/workflow/models";
import type { Project } from "@/types";

export default function FreelancerProjectWorkspacePage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";

  const [deliveries, setDeliveries] = useState<
    { id: string; name: string; url: string; approvalStatus: string }[]
  >([]);
  const [uploading, setUploading] = useState(false);
  const [fileNotice, setFileNotice] = useState("");
  const refreshFiles = useCallback(async () => {
    if (getDemoRole()) return;
    const response = await fetch("/api/projects/" + projectId + "/attachments", { cache: "no-store" }).catch(
      () => null,
    );
    if (response?.ok) setDeliveries((await response.json()).data);
    else setFileNotice("Could not load files.");
  }, [projectId]);
  useEffect(() => {
    void refreshFiles();
  }, [refreshFiles]);
  async function submitFile(file: File) {
    setUploading(true);
    setFileNotice("");
    const body = new FormData();
    body.set("file", file);
    try {
      const res = await fetch("/api/projects/" + projectId + "/attachments", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw Error(json.error?.message || "Upload failed.");
      setFileNotice("Deliverable submitted for review.");
      await refreshFiles();
    } catch (e) {
      setFileNotice(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }
  const [project, setProject] = useState<Project | null>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<
    Array<{ id: string; sender: string; text: string; time: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const proj = await api.getProject(projectId);
      setProject(proj);

      if (getDemoRole()) {
        const ds = loadDemoState();
        setAssignments(ds.assignments.filter((a) => a.projectId === proj.id));
        setChatMessages(
          ds.messages
            .filter((m) => m.projectId === proj.id)
            .map((m) => ({ id: m.id, sender: m.senderName, text: m.text, time: m.time })),
        );
        setLoading(false);
        return;
      }

      if (proj.id && proj.id !== "proj-1") {
        const [rRes, mRes] = await Promise.all([
          fetch(`/api/reviews?projectId=${proj.id}`, { credentials: "include", cache: "no-store" }),
          fetch(`/api/projects/${proj.id}/messages`, { credentials: "include", cache: "no-store" }),
        ]);
        if (rRes.ok) {
          const rJson = await rRes.json();
          setAssignments(rJson?.data ?? []);
        }
        if (mRes.ok) {
          const mJson = await mRes.json();
          setChatMessages(
            (mJson?.data ?? []).map((m: any) => ({
              id: m.id,
              sender: m.users?.full_name || "Collaborator",
              text: m.content,
              time: new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            })),
          );
        }
      }
    } catch {
      setError("Failed to load project workspace.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const sendProjectChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || !project || sending) return;
    setSending(true);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        ds.messages.push({
          id: `demo-m-${Date.now()}`,
          projectId: project.id,
          senderRole: "freelancer",
          senderName: ds.freelancerProfile.name,
          text,
          time: now,
        });
        saveDemoState(ds);
        setChatMessages((prev) => [
          ...prev,
          { id: String(Date.now()), sender: ds.freelancerProfile.name, text, time: now },
        ]);
        setChatInput("");
        return;
      }

      if (project.id !== "proj-1") {
        const res = await fetch(`/api/projects/${project.id}/messages`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text }),
        });
        if (!res.ok) throw new Error("Failed to send message.");
      }

      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setChatMessages((prev) => [...prev, { id: String(Date.now()), sender: "You", text, time: now }]);
      setChatInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  if (loading || !project) {
    return (
      <AppShell role="freelancer" title="Project Workspace">
        <LoadingState rows={3} />
      </AppShell>
    );
  }

  return (
    <AppShell
      role="freelancer"
      title={`Project: ${project.title}`}
      subtitle={`Agency: ${project.agencyName} • Due: ${project.dueDate}`}
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadWorkspace} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Badge variant="blue">{project.status}</Badge>
        </div>
      }
    >
      {error && <ErrorState message={error} onRetry={loadWorkspace} />}

      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Assignments & Review Comments */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-indigo-600" /> Assigned Deliverables &amp; Review Feedback
              </CardTitle>
              <div className="flex gap-2">
                <Link href={`/freelancer/projects/${project.id}/brief`}>
                  <Button size="sm" variant="outline">
                    <Sparkles className="h-3.5 w-3.5" /> Project Brief
                  </Button>
                </Link>
                <Link href={`/freelancer/projects/${project.id}/tasks`}>
                  <Button size="sm">
                    <CheckSquare className="h-3.5 w-3.5" /> Update Status
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {assignments.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No detailed assignments linked yet. Check the Project Brief or contact the agency.
                </p>
              ) : (
                assignments.map((a) => {
                  const stKey: AssignmentLifecycleStatus =
                    a.meta?.lifecycleStatus ?? a.lifecycleStatus ?? "pending_acceptance";
                  const st = LIFECYCLE_STATUS_META[stKey] ?? LIFECYCLE_STATUS_META.pending_acceptance;
                  const reviewComment = a.meta?.reviewComments ?? a.reviewComments;
                  const criteria = a.meta?.evaluationCriteria ?? a.evaluationCriteria;
                  const instructions = a.meta?.submissionInstructions ?? a.submissionInstructions;
                  return (
                    <div key={a.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-sm text-slate-900">{a.title}</h4>
                        <Badge variant={st.variant}>{st.label}</Badge>
                      </div>
                      <p className="text-sm text-slate-600">
                        {a.cleanDescription || a.description || "No description provided."}
                      </p>
                      {instructions && (
                        <p className="text-xs text-slate-500">
                          <strong>Submission Instructions:</strong> {instructions}
                        </p>
                      )}
                      {criteria && (
                        <p className="text-xs text-slate-500">
                          <strong>Evaluation Criteria:</strong> {criteria}
                        </p>
                      )}
                      {reviewComment && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                          <strong>Review Comment:</strong> {reviewComment}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Project Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Brief Summary &amp; Gaps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-slate-600">{project.brief.overview || "Brief overview not provided yet."}</p>
              {project.brief.missingFields.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <strong>Missing from Agency:</strong> {project.brief.missingFields.join(", ")}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Project Chat */}
        {!getDemoRole() && (
          <Card className="p-5 space-y-3">
            <h2 className="font-semibold">Files & deliverables</h2>
            {deliveries.map((file) => (
              <div key={file.id} className="flex justify-between gap-2">
                <a className="underline text-violet-600" href={file.url} download={file.name}>
                  {file.name}
                </a>
                <span>{file.approvalStatus}</span>
              </div>
            ))}
            <label className="block text-sm">
              Submit work · up to 25 MB
              <input
                type="file"
                disabled={uploading}
                className="mt-2 block border p-2"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void submitFile(file);
                  e.target.value = "";
                }}
              />
            </label>
            <p role="status">{uploading ? "Uploading…" : fileNotice}</p>
          </Card>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Project Collaboration Chat</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-h-60 overflow-y-auto space-y-2.5 rounded-lg bg-slate-50 p-3 border border-slate-200">
              {chatMessages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No messages yet. Send an update below.</p>
              ) : (
                chatMessages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-white p-2.5 border border-slate-100 text-sm">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{m.sender}</span>
                      <span>{m.time}</span>
                    </div>
                    <p className="mt-1 text-slate-700">{m.text}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={sendProjectChat} className="flex gap-2">
              <Input
                placeholder="Write a message to the agency..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={sending}
              />
              <Button type="submit" size="md" disabled={sending || !chatInput.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
