"use client";
import { ActivityFeed } from "@/components/shared/ActivityFeed";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  MessageSquare,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { InviteFreelancerPopover } from "@/components/shared/InviteFreelancerPopover";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import type { Project } from "@/types";

const LIFECYCLE_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "open", label: "Awaiting Assignment" },
  { value: "in_progress", label: "Active" },
  { value: "in_review", label: "Under Review" },
  { value: "revision_requested", label: "Revision Requested" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AgencyProjectWorkspacePage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";

  const [project, setProject] = useState<Project | null>(null);
  const [statusValue, setStatusValue] = useState("in_progress");
  const [attachments, setAttachments] = useState<any[]>([]);
  const [messages, setMessages] = useState<Array<{ id: string; sender: string; text: string; time: string }>>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await api.getProject(projectId);
      setProject(p);
      setStatusValue(p.status);

      if (getDemoRole()) {
        const ds = loadDemoState();
        setMessages(
          ds.messages
            .filter((m) => m.projectId === projectId || ds.projects.length === 1)
            .map((m) => ({
              id: m.id,
              sender: m.senderName,
              text: m.text,
              time: m.time,
            })),
        );
      } else {
        const [attRes, msgRes] = await Promise.all([
          fetch(`/api/projects/${projectId}/attachments`, { credentials: "include", cache: "no-store" }),
          fetch(`/api/projects/${projectId}/messages`, { credentials: "include", cache: "no-store" }),
        ]);
        if (attRes.ok) setAttachments((await attRes.json())?.data ?? []);
        if (msgRes.ok) {
          const rows = (await msgRes.json())?.data ?? [];
          setMessages(
            rows.map((m: any) => ({
              id: m.id,
              sender: m.sender?.full_name || "Collaborator",
              text: m.content,
              time: new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            })),
          );
        }
      }
    } catch {
      setError("Could not load project workspace.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleStatusUpdate = async (nextStatus: string) => {
    setStatusValue(nextStatus);
    if (!project) return;
    setProject({ ...project, status: nextStatus as Project["status"] });
    if (getDemoRole()) {
      const ds = loadDemoState();
      ds.projects = ds.projects.map((p) => (p.id === projectId ? { ...p, status: nextStatus } : p));
      saveDemoState(ds);
      setNotice(`Project status updated to ${nextStatus.replace("_", " ")}.`);
      return;
    }
    const response = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    }).catch(() => null);
    if (!response?.ok) {
      setNotice("Project status was not saved.");
      return;
    }
    setNotice(`Project status updated.`);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !project) return;
    const title = newTaskTitle.trim();
    setNewTaskTitle("");

    if (getDemoRole()) {
      const ds = loadDemoState();
      const newTask = {
        id: `task-${Date.now()}`,
        title,
        completed: false,
        priority: "medium" as const,
        assignee: project.tasks[0]?.assignee || ds.freelancerProfile.name,
        dueDate: project.dueDate,
      };
      setProject({ ...project, tasks: [...project.tasks, newTask] });
      ds.assignments.push({
        id: newTask.id,
        projectId,
        projectTitle: project.title,
        title,
        description: title,
        assigneeName: newTask.assignee,
        responsibilities: [title],
        requiredSkills: [],
        deliverables: [title],
        submissionInstructions: "Submit inside BriefSetu",
        evaluationCriteria: "Meets project brief acceptance criteria",
        deadline: project.dueDate,
        priority: "medium",
        lifecycleStatus: "pending_acceptance",
        reviewHistory: [],
      });
      saveDemoState(ds);
      setNotice(`Task "${title}" added.`);
      return;
    }

    const res = await fetch(`/api/projects/${projectId}/tasks`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, status: "todo" }),
    });
    if (res.ok) {
      const json = await res.json();
      setProject({
        ...project,
        tasks: [
          ...project.tasks,
          {
            id: json.data?.id || `task-${Date.now()}`,
            title,
            completed: false,
            priority: "medium",
            assignee: project.tasks[0]?.assignee || "Assignee",
            dueDate: project.dueDate,
          },
        ],
      });
      setNotice(`Task "${title}" created.`);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    const text = newMsg.trim();
    setNewMsg("");
    const msgItem = {
      id: `m-${Date.now()}`,
      sender: "Agency Admin",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, msgItem]);

    if (getDemoRole()) {
      const ds = loadDemoState();
      ds.messages.push({
        id: msgItem.id,
        projectId,
        senderRole: "agency",
        senderName: ds.agencyProfile.name,
        text,
        time: msgItem.time,
      });
      saveDemoState(ds);
      return;
    }

    await fetch(`/api/projects/${projectId}/messages`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    }).catch(() => null);
  };

  if (loading || !project) {
    return (
      <AppShell role="agency" title="Project Workspace">
        <LoadingState rows={4} />
      </AppShell>
    );
  }

  const doneCount = project.tasks.filter((t) => t.completed).length;
  const pct = project.tasks.length > 0 ? Math.round((doneCount / project.tasks.length) * 100) : project.progress;

  return (
    <AppShell
      role="agency"
      title={project.title}
      subtitle={`Project Workspace • Due ${project.dueDate}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/agency/projects">
            <Button size="sm" variant="outline">
              <ArrowLeft className="h-3.5 w-3.5" /> Projects
            </Button>
          </Link>
          <Button size="sm" variant="outline" onClick={loadWorkspace}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <InviteFreelancerPopover
            buttonLabel="Assign Freelancer"
            defaultTargetType="project"
            defaultTargetId={projectId}
            onInvited={(msg) => setNotice(msg)}
          />
          <Link href={`/agency/projects/${projectId}/brief`}>
            <Button size="sm">
              <Sparkles className="h-3.5 w-3.5" /> AI Brief Editor
            </Button>
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {notice && <SuccessBanner message={notice} />}
        {error && <ErrorState message={error} onRetry={loadWorkspace} />}

        {/* Top Summary & Status Actions */}
        <Card>
          <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5" /> {project.tasks[0]?.assignee || "Awaiting assignment"}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Deadline: {project.dueDate}
                </span>
                <span>
                  Progress: {pct}% ({doneCount}/{project.tasks.length} tasks)
                </span>
              </div>
              <p className="text-sm text-slate-700">{project.brief.overview}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                value={statusValue}
                onChange={(e) => handleStatusUpdate(e.target.value)}
                className="h-9 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100"
              >
                {LIFECYCLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <Button size="sm" variant="outline" onClick={() => handleStatusUpdate("revision_requested")}>
                <RotateCcw className="h-3.5 w-3.5" /> Request Revision
              </Button>
              <Button size="sm" onClick={() => handleStatusUpdate("completed")}>
                <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Approved Brief + Deliverables + Tasks */}
          <div className="lg:col-span-7 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Approved Brief &amp; Deliverables</CardTitle>
                <Link
                  href={`/agency/projects/${projectId}/brief`}
                  className="text-xs text-indigo-400 hover:underline"
                >
                  Edit in AI Brief Editor
                </Link>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div>
                  <p className="font-semibold uppercase text-slate-400 mb-1.5">Deliverables</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {project.brief.deliverables.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold uppercase text-slate-400 mb-1.5">Objectives</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {project.brief.objectives.map((c: string, i: number) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tasks ({project.tasks.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <form onSubmit={handleAddTask} className="flex gap-2">
                  <Input
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Add a project task or milestone..."
                    className="h-9 text-xs"
                  />
                  <Button type="submit" size="sm">
                    <Plus className="h-3.5 w-3.5" /> Add Task
                  </Button>
                </form>
                <div className="space-y-2">
                  {project.tasks.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between rounded-xl border border-slate-700/30 px-3 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{t.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {t.assignee} • Due {t.dueDate}
                        </p>
                      </div>
                      <Badge variant={t.completed ? "success" : "blue"}>
                        {t.completed ? "done" : "in progress"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Files + Project Discussion */}
          <div className="lg:col-span-5 space-y-6">
            <ActivityFeed project={projectId} />
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4 text-cyan-400" /> Files &amp; Attachments ({attachments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {attachments.length === 0 ? (
                  <p className="text-slate-500">
                    No files uploaded yet. Attach assets inside the AI Brief Editor.
                  </p>
                ) : (
                  attachments.map((att: any) => (
                    <a
                      key={att.id}
                      href={att.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-lg border border-slate-700/30 px-3 py-2 hover:bg-slate-800/30"
                    >
                      <span className="truncate font-medium">{att.name}</span>
                      <Badge variant={att.approvalStatus === "approved" ? "success" : "default"}>
                        {att.approvalStatus || "pending"}
                      </Badge>
                    </a>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-indigo-400" /> Project Discussion
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {messages.length === 0 ? (
                    <p className="text-xs text-slate-500">No messages on this project yet.</p>
                  ) : (
                    messages.map((m) => (
                      <div key={m.id} className="rounded-xl bg-slate-900/60 p-2.5 text-xs">
                        <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                          <span className="font-semibold text-cyan-300">{m.sender}</span>
                          <span>{m.time}</span>
                        </div>
                        <p className="text-slate-200">{m.text}</p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    placeholder="Write a project update..."
                    className="h-9 text-xs"
                  />
                  <Button type="submit" size="sm">
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
