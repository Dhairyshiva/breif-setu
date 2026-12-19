"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Film,
  Image as ImageIcon,
  Paperclip,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { api } from "@/lib/api";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import type { Project } from "@/types";

interface AttachmentItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  url: string;
  uploadedAt: string;
  approvalStatus?: "pending" | "approved" | "rejected";
}

interface RecommendationItem {
  id: string;
  title: string;
  suggestion: string;
  targetField: "tools" | "deliverables" | "deadline" | "budget" | "revisionPolicy";
  applyValue: string;
  status: "pending" | "accepted" | "rejected";
}

interface ClarificationItem {
  id: string;
  question: string;
  answer: string;
}

export default function AgencyBriefEditorPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";
  const [project, setProject] = useState<Project | null>(null);

  // Rough prompt & 14 structured fields
  const [rawPrompt, setRawPrompt] = useState("");
  const [briefTitle, setBriefTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [description, setDescription] = useState("");
  const [scopeOfWork, setScopeOfWork] = useState("");
  const [deliverablesText, setDeliverablesText] = useState("");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [assetsText, setAssetsText] = useState("");
  const [referencesText, setReferencesText] = useState("");
  const [deadline, setDeadline] = useState("");
  const [budget, setBudget] = useState("");
  const [toolsText, setToolsText] = useState("");
  const [revisionPolicy, setRevisionPolicy] = useState("");
  const [communicationReq, setCommunicationReq] = useState("");
  const [acceptanceText, setAcceptanceText] = useState("");

  // Right Panel: AI Recommendations & Clarifications
  const [readiness, setReadiness] = useState<number>(0);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [analysisNotes, setAnalysisNotes] = useState<string[]>([]);
  const [clarifications, setClarifications] = useState<ClarificationItem[]>([]);

  // Attachments
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [attError, setAttError] = useState<string | null>(null);

  const [previewMode, setPreviewMode] = useState(false);
  const [refining, setRefining] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    api
      .getProject(projectId)
      .then((p) => {
        setProject(p);
        setBriefTitle(p.title);
        setObjective(p.brief.objectives[0] ?? "");
        setDescription(p.brief.overview ?? "");
        setScopeOfWork(p.brief.objectives.join("\n"));
        setDeliverablesText(p.brief.deliverables.join("\n"));
        setDeadline(p.brief.timeline ?? p.dueDate ?? "");
        setBudget("");

        setMissingFields(p.brief.missingFields ?? []);
        setRawPrompt(p.brief.overview ?? "");
        if (!getDemoRole())
          fetch("/api/projects/" + projectId + "/brief", { cache: "no-store" })
            .then(async (response) => {
              if (!response.ok) return;
              const data = (await response.json()).data;
              if (data?.raw_prompt) setRawPrompt(data.raw_prompt);
              const fields = data?.structured_data?.editor;
              if (fields) {
                setBriefTitle(fields.briefTitle ?? "");
                setObjective(fields.objective ?? "");
                setDescription(fields.description ?? "");
                setScopeOfWork(fields.scopeOfWork ?? "");
                setDeliverablesText(fields.deliverablesText ?? "");
                setRequiredSkills(fields.requiredSkills ?? "");
                setAssetsText(fields.assetsText ?? "");
                setReferencesText(fields.referencesText ?? "");
                setDeadline(fields.deadline ?? "");
                setBudget(fields.budget ?? "");
                setToolsText(fields.toolsText ?? "");
                setRevisionPolicy(fields.revisionPolicy ?? "");
                setCommunicationReq(fields.communicationReq ?? "");
                setAcceptanceText(fields.acceptanceText ?? "");
              }
            })
            .catch(() => setNotice("Unable to restore saved fields."));
      })
      .catch(() => setNotice("Could not load project."));

    if (projectId !== "proj-1" && !getDemoRole()) {
      fetch(`/api/projects/${projectId}/attachments`, { credentials: "include", cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (Array.isArray(j?.data)) setAttachments(j.data);
        })
        .catch(() => null);
    }
  }, [projectId]);

  useEffect(() => {
    const fields = [
      briefTitle,
      objective,
      description,
      scopeOfWork,
      deliverablesText,
      deadline,
      budget,
      acceptanceText,
    ];
    setReadiness(
      Math.round((100 * fields.filter((v) => v.trim() && !/^(missing|not set)$/i.test(v)).length) / fields.length),
    );
  }, [briefTitle, objective, description, scopeOfWork, deliverablesText, deadline, budget, acceptanceText]);

  const buildSmartRecommendations = (text: string) => {
    const lower = text.toLowerCase();
    const recs: RecommendationItem[] = [];
    const qs: ClarificationItem[] = [];
    const missing: string[] = [];

    if (lower.includes("reel") || lower.includes("instagram") || lower.includes("video")) {
      if (!lower.includes("9:16") && !lower.includes("1080x1920")) {
        missing.push("Video Dimensions / Aspect Ratio");
        recs.push({
          id: "rec-aspect",
          title: "Missing Video Dimensions",
          suggestion:
            "You mentioned a reel/video, but dimensions are not specified. Consider specifying 9:16 (1080x1920 MP4) for Instagram Reels.",
          targetField: "tools",
          applyValue: "Aspect Ratio: 9:16 (1080x1920 MP4, 30/60fps)",
          status: "pending",
        });
      }
    }
    if (!deadline.trim() || deadline.toLowerCase().includes("soon") || deadline.toLowerCase().includes("tbd")) {
      missing.push("Exact Delivery Deadline");
      recs.push({
        id: "rec-deadline",
        title: "Ambiguous Timeline",
        suggestion:
          '"Soon" is ambiguous for delivery scheduling. Set a concrete calendar deadline and first-draft milestone.',
        targetField: "deadline",
        applyValue: new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10),
        status: "pending",
      });
      qs.push({ id: "q-deadline", question: "What is the exact final delivery date?", answer: "" });
    }
    if (!budget.trim() || budget.toLowerCase().includes("tbd")) {
      missing.push("Project Budget");
      qs.push({ id: "q-budget", question: "What is the approved budget or budget range?", answer: "" });
    }
    if (!revisionPolicy.trim()) {
      missing.push("Revision Policy");
      recs.push({
        id: "rec-revision",
        title: "Unspecified Revision Policy",
        suggestion:
          "Define included revision rounds (e.g., 2 rounds of consolidated feedback) to prevent scope creep.",
        targetField: "revisionPolicy",
        applyValue: "Includes 2 rounds of consolidated revisions within 48h feedback windows.",
        status: "pending",
      });
    }
    if (recs.length === 0) {
      recs.push({
        id: "rec-format",
        title: "Specify Handoff Formats",
        suggestion: "Confirm source file handoff requirements alongside final exports.",
        targetField: "deliverables",
        applyValue: "Final exported deliverables + editable source project files",
        status: "pending",
      });
    }
    if (qs.length === 0) {
      qs.push({
        id: "q-assets",
        question: "Are brand guidelines, fonts, and raw product assets ready to share immediately?",
        answer: "",
      });
    }

    setMissingFields(missing);
    setRecommendations(recs);
    setClarifications(qs);
  };

  const handleStructureWithAI = async () => {
    const promptInput = rawPrompt.trim() || `${briefTitle}: ${description}`;
    if (!promptInput) return;
    setRefining(true);
    setNotice(null);

    try {
      const answeredContext = clarifications
        .filter((c) => c.answer.trim())
        .map((c) => `Q: ${c.question}\nA: ${c.answer}`)
        .join("\n");
      const fullInstructions = answeredContext
        ? `${promptInput}\n\nAgency Clarifications:\n${answeredContext}`
        : promptInput;

      if (!getDemoRole()) {
        const res = await fetch("/api/ai/brief/structure", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rawInstructions: fullInstructions,
          }),
        });
        if (!res.ok) {
          setNotice("Brief generation failed. Check the AI service configuration.");
          return;
        }
        if (res.ok) {
          const json = await res.json();
          const b = json?.data?.brief;
          if (json?.data?.aiMode !== "llm") {
            setNotice("AI unavailable. Original instructions preserved for manual editing.");
            return;
          }
          if (b) {
            setMissingFields(b.missingFields ?? []);
            setClarifications(
              (b.clarificationQuestions ?? []).map((q: ClarificationItem) => ({
                id: q.id,
                question: q.question,
                answer: "",
              })),
            );
            setAnalysisNotes(b.aiInsights?.actionableRecommendations ?? []);
            if (answeredContext) setRawPrompt(fullInstructions);
            if (b.projectTitle?.value) setBriefTitle(b.projectTitle.value);
            if (b.objective?.value) setObjective(b.objective.value);
            if (b.projectDescription?.value) setDescription(b.projectDescription.value);
            if (Array.isArray(b.deliverables?.value)) setDeliverablesText(b.deliverables.value.join("\n"));
            if (b.deadline?.value && b.deadline.value !== "Missing") setDeadline(b.deadline.value);
            if (b.budget?.value)
              setBudget(
                typeof b.budget.value === "string"
                  ? b.budget.value
                  : [
                      b.budget.value.currency,
                      b.budget.value.amount,
                      b.budget.value.pricingModel === "unspecified" ? "" : b.budget.value.pricingModel,
                    ]
                      .filter((v) => v != null)
                      .join(" ")
                      .trim(),
              );
            if (b.scopeOfWork?.value) setScopeOfWork(b.scopeOfWork.value.join("\n"));
            if (b.requiredSkills?.value) setRequiredSkills(b.requiredSkills.value.join(", "));
            if (b.acceptanceCriteria?.value) setAcceptanceText(b.acceptanceCriteria.value.join("\n"));
            if (b.softwareOrTools?.value) setToolsText(b.softwareOrTools.value.join(", "));
            if (b.references?.value) setReferencesText(b.references.value.join("\n"));
            if (b.assetsAndResources?.value) setAssetsText(b.assetsAndResources.value);
            if (b.communicationRequirements?.value) setCommunicationReq(b.communicationRequirements.value);
            if (b.revisionPolicy?.value) setRevisionPolicy(b.revisionPolicy.value);
          }
        }
      } else {
        setDescription(fullInstructions);
      }

      if (getDemoRole()) buildSmartRecommendations(fullInstructions);
      setNotice(
        getDemoRole() ? "Demo suggestions ready." : "Draft ready. Review the extracted fields before approving.",
      );
    } catch {
      setNotice("Could not generate the brief. Check the connection and retry.");
    } finally {
      setRefining(false);
    }
  };

  const handleRecommendationDecision = (id: string, decision: "accepted" | "rejected") => {
    setRecommendations((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (decision === "accepted" && r.status !== "accepted") {
          if (r.targetField === "tools") {
            setToolsText((v) => (v ? `${v}\n${r.applyValue}` : r.applyValue));
          } else if (r.targetField === "deadline") {
            setDeadline(r.applyValue);
          } else if (r.targetField === "revisionPolicy") {
            setRevisionPolicy(r.applyValue);
          } else if (r.targetField === "deliverables") {
            setDeliverablesText((v) => (v ? `${v}\n${r.applyValue}` : r.applyValue));
          }
        }
        return { ...r, status: decision };
      }),
    );
  };

  const handleSaveBrief = async (approve: boolean) => {
    if (!project) return;
    setSaving(true);
    setNotice(null);
    try {
      const deliverablesArr = deliverablesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const acceptanceArr = acceptanceText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      if (getDemoRole()) {
        const ds = loadDemoState();
        ds.projects = ds.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                title: briefTitle || p.title,
                dueDate: deadline || p.dueDate,
                overview: description,
                objectives: [objective, ...scopeOfWork.split("\n")].filter(Boolean),
                deliverables: deliverablesArr,
                acceptanceCriteria: acceptanceArr,
                missingFields,
              }
            : p,
        );
        saveDemoState(ds);
        setNotice(approve ? "Brief approved and published to the assigned freelancer." : "Brief draft saved.");
        return;
      }

      if (projectId !== "proj-1") {
        const saved = await fetch(`/api/projects/${projectId}/brief`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rawPrompt,
            structuredData: {
              summary: description,
              objectives: [objective, ...scopeOfWork.split("\n")].filter(Boolean),
              deliverables: deliverablesArr.map((d) => ({
                title: d,
                description: d,
                acceptanceCriteria: acceptanceArr,
              })),
              requiredSkills: requiredSkills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              editor: {
                briefTitle,
                objective,
                description,
                scopeOfWork,
                deliverablesText,
                requiredSkills,
                assetsText,
                referencesText,
                deadline,
                budget,
                toolsText,
                revisionPolicy,
                communicationReq,
                acceptanceText,
              },
              missingFields,
              risksAndAssumptions: missingFields,
              tools: toolsText,
              revisionPolicy,
              communicationRequirements: communicationReq,
              assets: assetsText,
              references: referencesText,
              budget,
              attachments,
            },
          }),
        });
        if (!saved.ok) throw Error("Draft save failed. Check your entries and try again.");
        if (approve) {
          const approved = await fetch(`/api/projects/${projectId}/brief/approve`, {
            method: "POST",
            credentials: "include",
          });
          if (!approved.ok) throw Error("Draft saved, but approval failed.");
        }
      } else throw Error("Choose a saved project first.");
      setNotice(approve ? "Brief approved and published to freelancer workspace." : "Brief draft saved.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setAttError(null);
    setUploading(true);
    setUploadProgress(25);
    try {
      for (const file of Array.from(files)) {
        if (file.size > 25 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds the 25 MB size limit.`);
        }
        if (projectId === "proj-1" || getDemoRole()) {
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
              approvalStatus: "pending",
            },
          ]);
          continue;
        }
        const fd = new FormData();
        fd.append("file", file);
        setUploadProgress(65);
        const res = await fetch(`/api/projects/${projectId}/attachments`, {
          method: "POST",
          credentials: "include",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error?.message ?? `Failed to upload ${file.name}`);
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

  const handleMediaApproval = async (attId: string, approvalStatus: "approved" | "rejected") => {
    if (projectId !== "proj-1" && !attId.startsWith("local-") && !getDemoRole()) {
      const operation = await fetch(`/api/projects/${projectId}/attachments`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attachmentId: attId, approvalStatus }),
      }).catch(() => null);
      if (!operation?.ok) {
        setAttError("File change could not be saved.");
        return;
      }
    }
    setAttachments((prev) => prev.map((a) => (a.id === attId ? { ...a, approvalStatus } : a)));
  };

  const handleRemoveAttachment = async (attId: string) => {
    if (projectId !== "proj-1" && !attId.startsWith("local-") && !getDemoRole()) {
      const operation = await fetch(
        `/api/projects/${projectId}/attachments?attachmentId=${encodeURIComponent(attId)}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      ).catch(() => null);
      if (!operation?.ok) {
        setAttError("File change could not be saved.");
        return;
      }
    }
    setAttachments((prev) => prev.filter((a) => a.id !== attId));
  };

  if (!project) {
    return (
      <AppShell role="agency" title="AI Brief Editor">
        {notice || <LoadingState rows={4} />}
      </AppShell>
    );
  }

  return (
    <AppShell
      role="agency"
      title="AI Brief Editor"
      subtitle={`Two-panel brief studio & AI recommendations • ${briefTitle || project.title}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/agency/projects/${projectId}`}>
            <Button size="sm" variant="outline">
              <ArrowLeft className="h-3.5 w-3.5" /> Project
            </Button>
          </Link>
          <Badge variant={readiness >= 80 ? "success" : "warning"}>Readiness: {readiness}%</Badge>
          <Button size="sm" variant="outline" onClick={() => setPreviewMode((v) => !v)}>
            <Eye className="h-3.5 w-3.5" /> {previewMode ? "Back to Editor" : "Preview Brief"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleSaveBrief(false)} disabled={saving}>
            <Save className="h-3.5 w-3.5" /> Save Draft
          </Button>
          <Button size="sm" onClick={() => handleSaveBrief(true)} disabled={saving}>
            <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Publish
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {notice && (
          <p role="status" className="rounded-xl border p-4 bg-white text-sm">
            {notice}
          </p>
        )}
        {attError && <ErrorState message={attError} />}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT PANEL: Structured Brief Editor */}
          <div className="lg:col-span-7 space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Wand2 className="h-4 w-4 text-cyan-400" /> Rough Instructions → Structured Brief
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  rows={3}
                  value={rawPrompt}
                  onChange={(e) => setRawPrompt(e.target.value)}
                  placeholder='Example: "Need a 30-second product reel for Instagram. Make it modern and engaging. We have product images. Need delivery soon."'
                />
                <Button size="sm" onClick={handleStructureWithAI} disabled={refining}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {refining ? "Structuring Brief..." : "Generate Structured Brief & Recommendations"}
                </Button>
              </CardContent>
            </Card>

            {previewMode ? (
              <Card>
                <CardHeader>
                  <CardTitle>{briefTitle}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-slate-700">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Objective</p>
                    <p className="mt-1">{objective || "Not specified"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Description</p>
                    <p className="mt-1 whitespace-pre-wrap">{description || "Not specified"}</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-400">Deadline</p>
                      <p className="mt-1">{deadline || "Missing — needs confirmation"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-400">Budget</p>
                      <p className="mt-1">{budget || "Missing — needs confirmation"}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Deliverables</p>
                    <p className="mt-1 whitespace-pre-wrap">{deliverablesText || "Not specified"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Tools &amp; Technical Requirements
                    </p>
                    <p className="mt-1 whitespace-pre-wrap">{toolsText || "Not specified"}</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Structured Brief Fields (Editable)</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div className="sm:col-span-2">
                    <label className="font-semibold uppercase text-slate-400">Project Title</label>
                    <Input value={briefTitle} onChange={(e) => setBriefTitle(e.target.value)} className="mt-1" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold uppercase text-slate-400">Objective</label>
                    <Input value={objective} onChange={(e) => setObjective(e.target.value)} className="mt-1" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold uppercase text-slate-400">Description</label>
                    <Textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold uppercase text-slate-400">Scope of Work</label>
                    <Textarea
                      rows={2}
                      value={scopeOfWork}
                      onChange={(e) => setScopeOfWork(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">Deliverables (one per line)</label>
                    <Textarea
                      rows={3}
                      value={deliverablesText}
                      onChange={(e) => setDeliverablesText(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">
                      Acceptance Criteria (one per line)
                    </label>
                    <Textarea
                      rows={3}
                      value={acceptanceText}
                      onChange={(e) => setAcceptanceText(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">Required Skills</label>
                    <Input
                      value={requiredSkills}
                      onChange={(e) => setRequiredSkills(e.target.value)}
                      placeholder="Premiere Pro, Motion, UI/UX"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">
                      Tools &amp; Technical Requirements
                    </label>
                    <Input
                      value={toolsText}
                      onChange={(e) => setToolsText(e.target.value)}
                      placeholder="9:16 MP4, Figma, Next.js..."
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">Deadline</label>
                    <Input
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      placeholder="YYYY-MM-DD"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">Budget</label>
                    <Input
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="e.g. $1,200 fixed"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">Assets Provided</label>
                    <Input
                      value={assetsText}
                      onChange={(e) => setAssetsText(e.target.value)}
                      placeholder="Product photos, brand kit..."
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">References / Links</label>
                    <Input
                      value={referencesText}
                      onChange={(e) => setReferencesText(e.target.value)}
                      placeholder="Inspiration URLs..."
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">Revision Policy</label>
                    <Input
                      value={revisionPolicy}
                      onChange={(e) => setRevisionPolicy(e.target.value)}
                      placeholder="e.g. 2 revision rounds"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase text-slate-400">Communication Requirements</label>
                    <Input
                      value={communicationReq}
                      onChange={(e) => setCommunicationReq(e.target.value)}
                      placeholder="Async check-ins every 48h"
                      className="mt-1"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Media & Document Attachments */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Paperclip className="h-4 w-4 text-cyan-400" /> Media &amp; Document Attachments
                </CardTitle>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? `Uploading (${uploadProgress}%)...` : "Upload Media / PDF"}
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*,.pdf,.doc,.docx,.txt,.md"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                </label>
              </CardHeader>
              <CardContent>
                {attachments.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Attach reference photos, sample videos, or PDF specifications.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {attachments.map((att) => {
                      const isImg = att.mimeType.startsWith("image/");
                      const isVid = att.mimeType.startsWith("video/");
                      return (
                        <div
                          key={att.id}
                          className="rounded-lg border border-slate-700/40 p-2.5 text-xs space-y-2"
                        >
                          {isImg && att.url && (
                            <img src={att.url} alt={att.name} className="h-28 w-full rounded object-cover" />
                          )}
                          {isVid && att.url && (
                            <video
                              src={att.url}
                              controls
                              className="h-28 w-full rounded bg-black object-contain"
                            />
                          )}
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 truncate font-medium">
                              {isImg ? (
                                <ImageIcon className="h-3.5 w-3.5" />
                              ) : isVid ? (
                                <Film className="h-3.5 w-3.5" />
                              ) : (
                                <FileText className="h-3.5 w-3.5" />
                              )}
                              {att.name}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleMediaApproval(att.id, "approved")}
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  att.approvalStatus === "approved"
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-800 text-slate-300"
                                }`}
                              >
                                {att.approvalStatus === "approved" ? "Approved" : "Approve"}
                              </button>
                              <a href={att.url} download={att.name} className="text-slate-400 hover:text-white">
                                <Download className="h-3.5 w-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleRemoveAttachment(att.id)}
                                className="text-slate-400 hover:text-rose-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* RIGHT PANEL: AI Recommendations & Clarifications */}
          <div className="lg:col-span-5 space-y-5">
            <Card className="border-indigo-500/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-cyan-400" /> AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                {missingFields.length > 0 && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-1.5">
                    <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" /> Missing / Unclear Information
                    </p>
                    <ul className="list-disc pl-4 text-amber-100/90 space-y-0.5">
                      {missingFields.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysisNotes.map((note, index) => (
                  <p key={index} className="p-3 rounded-xl bg-violet-50 text-violet-950 leading-relaxed">
                    {note}
                  </p>
                ))}
                {recommendations.length === 0 && analysisNotes.length === 0 ? (
                  <p className="text-slate-400">
                    Click &quot;Generate Structured Brief &amp; Recommendations&quot; to detect missing details,
                    format gaps, and scope improvements.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {recommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">{rec.title}</span>
                          {rec.status !== "pending" && (
                            <Badge variant={rec.status === "accepted" ? "success" : "default"}>{rec.status}</Badge>
                          )}
                        </div>
                        <p className="text-slate-300 leading-relaxed">{rec.suggestion}</p>
                        {rec.status === "pending" && (
                          <div className="flex gap-2 pt-1">
                            <Button size="sm" onClick={() => handleRecommendationDecision(rec.id, "accepted")}>
                              <Check className="h-3 w-3" /> Accept &amp; Apply
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRecommendationDecision(rec.id, "rejected")}
                            >
                              <X className="h-3 w-3" /> Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {clarifications.length > 0 && (
                  <div className="border-t border-slate-800 pt-4 space-y-3">
                    <p className="font-semibold uppercase tracking-wider text-cyan-300 text-[11px]">
                      Clarification Questions
                    </p>
                    {clarifications.map((c) => (
                      <div key={c.id} className="space-y-1">
                        <label className="text-slate-200 block font-medium">{c.question}</label>
                        <Input
                          value={c.answer}
                          onChange={(e) =>
                            setClarifications((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, answer: e.target.value } : x)),
                            )
                          }
                          placeholder="Type your answer..."
                          className="h-8 text-xs"
                        />
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={handleStructureWithAI}
                      disabled={refining}
                    >
                      <Wand2 className="h-3.5 w-3.5" /> Regenerate Brief with Answers
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
