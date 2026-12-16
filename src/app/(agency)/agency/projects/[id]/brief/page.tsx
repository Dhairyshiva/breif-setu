"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  MessageSquare,
  Minimize2,
  Paperclip,
  Save,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea, Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { Project } from "@/types";

interface AttachmentItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  url: string;
  uploadedAt: string;
}

export default function AgencyBriefEditorPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";
  const [project, setProject] = useState<Project | null>(null);
  const [saved, setSaved] = useState(false);
  const [refined, setRefined] = useState(false);
  const [readiness, setReadiness] = useState<number>(82);
  const [insights, setInsights] = useState<any | null>(null);
  const [refining, setRefining] = useState(false);

  // Attachments state
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [attError, setAttError] = useState<string | null>(null);

  // Minimized AI Chat state (collapsed by default)
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "ai"; text: string }>>([
    {
      role: "ai",
      text: "Ask me to clarify scope, detect missing requirements, or suggest deliverables for this brief.",
    },
  ]);

  useEffect(() => {
    api.getProject(projectId).then(setProject);
    if (projectId !== "proj-1") {
      fetch(`/api/projects/${projectId}/attachments`, { credentials: "include", cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (Array.isArray(j?.data)) setAttachments(j.data);
        })
        .catch(() => null);
    }
  }, [projectId]);

  if (!project) {
    return (
      <AppShell role="agency" title="AI Brief Editor">
        <LoadingState rows={3} />
      </AppShell>
    );
  }

  const handleAIRefine = async () => {
    setRefining(true);
    try {
      const res = await fetch("/api/ai/brief/structure", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id !== "proj-1" ? project.id : undefined,
          rawInstructions: `${project.title}: ${project.brief.overview}. Timeline: ${project.brief.timeline}`,
        }),
      });
      const json = await res.json();
      const b = json?.data?.brief;
      if (b) {
        if (typeof b.completenessScore === "number") setReadiness(b.completenessScore);
        if (b.aiInsights) setInsights(b.aiInsights);
        setProject({
          ...project,
          brief: {
            ...project.brief,
            overview: b.projectDescription?.value || project.brief.overview,
            objectives: b.objective?.value ? [b.objective.value] : project.brief.objectives,
            deliverables: b.deliverables?.value || project.brief.deliverables,
            timeline: b.deadline?.value || project.brief.timeline,
            missingFields: b.missingFields || [],
          },
        });
      }
    } catch {}
    setRefining(false);
    setRefined(true);
  };

  const handleSaveAndSync = async () => {
    if (project.id !== "proj-1") {
      await fetch(`/api/projects/${project.id}/brief`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawPrompt: project.brief.overview,
          structuredData: {
            summary: project.brief.overview,
            objectives: project.brief.objectives,
            deliverables: project.brief.deliverables.map((d) => ({
              title: d,
              description: d,
              acceptanceCriteria: [],
            })),
            requiredSkills: [],
            timelineMilestones: [],
            risksAndAssumptions: [],
            attachments,
          },
        }),
      });
      await fetch(`/api/projects/${project.id}/brief/approve`, {
        method: "POST",
        credentials: "include",
      });
    }
    setSaved(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setAttError(null);
    setUploading(true);
    setUploadProgress(25);

    try {
      for (const file of Array.from(files)) {
        if (project.id === "proj-1") {
          const localUrl = URL.createObjectURL(file);
          setAttachments((prev) => [
            ...prev,
            {
              id: `local-${Date.now()}-${file.name}`,
              name: file.name,
              size: file.size,
              mimeType: file.type,
              url: localUrl,
              uploadedAt: new Date().toISOString(),
            },
          ]);
          continue;
        }

        const fd = new FormData();
        fd.append("file", file);
        setUploadProgress(65);
        const res = await fetch(`/api/projects/${project.id}/attachments`, {
          method: "POST",
          credentials: "include",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.error?.message ?? `Failed to upload ${file.name}`);
        }
        setAttachments((prev) => [...prev, json.data]);
      }
      setUploadProgress(100);
    } catch (err) {
      setAttError(err instanceof Error ? err.message : "File upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveAttachment = async (attId: string) => {
    setAttError(null);
    if (project.id !== "proj-1" && !attId.startsWith("local-")) {
      const res = await fetch(
        `/api/projects/${project.id}/attachments?attachmentId=${encodeURIComponent(attId)}`,
        { method: "DELETE", credentials: "include" }
      );
      if (!res.ok) {
        setAttError("Failed to remove attachment.");
        return;
      }
    }
    setAttachments((prev) => prev.filter((a) => a.id !== attId));
  };

  const handleAskAiChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q || chatSending) return;
    setChatMessages((prev) => [...prev, { role: "user", text: q }]);
    setChatInput("");
    setChatSending(true);
    try {
      const res = await fetch("/api/ai/brief/structure", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawInstructions: `Context: ${project.title}. Current overview: ${project.brief.overview}. User question/instruction: ${q}`,
        }),
      });
      const json = await res.json();
      const b = json?.data?.brief;
      const reply =
        b?.aiInsights?.requirementAnalysis ||
        (b?.missingFields?.length
          ? `Missing fields identified: ${b.missingFields.join(", ")}.`
          : "Brief looks well-structured. Ready for review.");
      setChatMessages((prev) => [...prev, { role: "ai", text: reply }]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "ai", text: "Unable to reach AI assistant right now." },
      ]);
    } finally {
      setChatSending(false);
    }
  };

  return (
    <AppShell
      role="agency"
      title="AI Project Brief Editor"
      subtitle={project.title}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={readiness >= 80 ? "success" : "warning"}>AI Readiness: {readiness}%</Badge>
          <Button size="sm" variant="outline" onClick={handleAIRefine} disabled={refining}>
            <Wand2 className="h-3.5 w-3.5" /> {refining ? "Analyzing..." : "AI Auto-Refine"}
          </Button>
          <Button size="sm" onClick={handleSaveAndSync}>
            <Save className="h-3.5 w-3.5" /> Save &amp; Sync
          </Button>
        </div>
      }
    >
      <div className="space-y-6 max-w-4xl">
        {saved && <SuccessBanner message="Brief saved and synced to freelancer workspace." />}
        {refined && <SuccessBanner message="AI refined the project overview with clearer scope & SLA coverage." />}
        {attError && <ErrorState message={attError} />}

        {/* Project Overview + File Attachments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Project Overview &amp; Attachments</CardTitle>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-600">
              <Sparkles className="h-3.5 w-3.5" /> AI-Generated
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={project.brief.overview}
              onChange={(e) =>
                setProject({ ...project, brief: { ...project.brief, overview: e.target.value } })
              }
            />

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <Paperclip className="h-3.5 w-3.5" /> Project Attachments (Photos, Videos, Documents, PDFs)
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? `Uploading (${uploadProgress}%)...` : "Upload Files"}
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*,.pdf,.doc,.docx,.txt,.md"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                </label>
              </div>

              {attachments.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No files attached yet. Upload reference images, videos, or requirement PDFs.
                </p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {attachments.map((att) => {
                    const isImg = att.mimeType.startsWith("image/");
                    const isVid = att.mimeType.startsWith("video/");
                    return (
                      <div
                        key={att.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isImg && att.url ? (
                            <img
                              src={att.url}
                              alt={att.name}
                              className="h-9 w-9 rounded object-cover shrink-0 border border-slate-200"
                            />
                          ) : isImg ? (
                            <ImageIcon className="h-5 w-5 text-indigo-600 shrink-0" />
                          ) : isVid ? (
                            <Film className="h-5 w-5 text-teal-600 shrink-0" />
                          ) : (
                            <FileText className="h-5 w-5 text-slate-600 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate">{att.name}</p>
                            <p className="text-[10px] text-slate-500">
                              {(att.size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {att.url && (
                            <a
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              download={att.name}
                              className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                              title="View / Download"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachment(att.id)}
                            className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Remove attachment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Timeline</CardTitle></CardHeader>
          <CardContent>
            <Input
              value={project.brief.timeline}
              onChange={(e) =>
                setProject({ ...project, brief: { ...project.brief, timeline: e.target.value } })
              }
            />
          </CardContent>
        </Card>

        {insights && (
          <Card>
            <CardHeader>
              <CardTitle>AI Requirement Analysis &amp; Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {insights.requirementAnalysis && (
                <div>
                  <h4 className="font-semibold text-slate-900">Requirement Analysis</h4>
                  <p className="mt-1 text-slate-600">{insights.requirementAnalysis}</p>
                </div>
              )}
              {Array.isArray(insights.riskIdentification) && insights.riskIdentification.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-900">Identified Risks</h4>
                  <ul className="mt-1 list-disc pl-5 space-y-1 text-slate-600">
                    {insights.riskIdentification.map((r: string, i: number) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              )}
              {Array.isArray(insights.actionableRecommendations) && insights.actionableRecommendations.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-900">Actionable Next Steps</h4>
                  <ul className="mt-1 list-disc pl-5 space-y-1 text-slate-600">
                    {insights.actionableRecommendations.map((n: string, i: number) => <li key={i}>{n}</li>)}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Minimized by default floating AI Chat widget */}
      <div className="fixed bottom-5 right-5 z-40">
        {!chatOpen ? (
          <Button
            type="button"
            onClick={() => setChatOpen(true)}
            className="rounded-full shadow-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5"
          >
            <MessageSquare className="h-4 w-4" />
            AI Brief Assistant
          </Button>
        ) : (
          <Card className="w-80 sm:w-96 shadow-2xl border-indigo-300">
            <CardHeader className="flex flex-row items-center justify-between py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-600" /> AI Brief Assistant
              </CardTitle>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Minimize AI Chat"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </CardHeader>
            <CardContent className="p-3 space-y-3">
              <div className="h-52 overflow-y-auto space-y-2 rounded-lg bg-slate-50 p-2.5 border border-slate-200 text-xs">
                {chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg p-2 ${
                      m.role === "user"
                        ? "bg-indigo-600 text-white ml-6"
                        : "bg-white text-slate-800 border border-slate-200 mr-4"
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <form onSubmit={handleAskAiChat} className="flex gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask AI about this brief..."
                  disabled={chatSending}
                />
                <Button type="submit" size="sm" disabled={chatSending || !chatInput.trim()}>
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
