"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  ListTodo,
  Send,
  Sparkles,
  Users,
  AlertTriangle,
} from "lucide-react";
import { DashboardShell, type NavTab } from "./DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { StructuredBriefV2 } from "@/lib/agents/project-structuring/schema";

interface AgencyUser {
  id: string;
  email: string;
  fullName: string;
}

const SAMPLE_MESSY_PROMPTS = [
  {
    label: "Sample 1: Instagram Product Video",
    text: "Need a 30 second Instagram video for our new product. Make it modern. We will share product photos. Need it soon.",
  },
  {
    label: "Sample 2: Fintech Landing Page",
    text: "We need a freelancer to build a modern landing page for our fintech app. Should look clean and convert well. Need it soon.",
  },
];

const BRIEF_FIELD_LABELS: Array<{ key: keyof StructuredBriefV2; label: string }> = [
  { key: "projectTitle", label: "Project Title" },
  { key: "objective", label: "Objective" },
  { key: "projectDescription", label: "Project Description" },
  { key: "scopeOfWork", label: "Scope of Work" },
  { key: "deliverables", label: "Deliverables" },
  { key: "requiredSkills", label: "Required Skills" },
  { key: "assetsAndResources", label: "Assets & Resources" },
  { key: "references", label: "References" },
  { key: "deadline", label: "Deadline" },
  { key: "budget", label: "Budget" },
  { key: "technicalRequirements", label: "Technical Requirements" },
  { key: "softwareOrTools", label: "Software or Tools" },
  { key: "revisionPolicy", label: "Revision Policy" },
  { key: "communicationRequirements", label: "Communication Requirements" },
  { key: "acceptanceCriteria", label: "Acceptance Criteria" },
];

export function AgencyDashboardClient({ user }: { user: AgencyUser }) {
  const [activeTab, setActiveTab] = useState("projects");
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Data state
  const [projects, setProjects] = useState<any[]>([]);
  const [freelancers, setFreelancers] = useState<any[]>([]);
  const [communities, setCommunities] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [agencyProfile, setAgencyProfile] = useState<any>({});

  // Project create form
  const [newProjTitle, setNewProjTitle] = useState("");
  const [newProjBudgetMin, setNewProjBudgetMin] = useState("");
  const [newProjBudgetMax, setNewProjBudgetMax] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  // AI Brief Builder state
  const [rawInstructions, setRawInstructions] = useState("");
  const [briefLoading, setBriefLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [structuredBrief, setStructuredBrief] = useState<StructuredBriefV2 | null>(null);
  const [clarificationInputs, setClarificationInputs] = useState<Record<string, string>>({});

  // Tasks & Messages state
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [projectMessages, setProjectMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");

  // Communities state
  const [commName, setCommName] = useState("");
  const [commCategory, setCommCategory] = useState("design");
  const [commDesc, setCommDesc] = useState("");
  const [selectedCommId, setSelectedCommId] = useState("");
  const [commMembers, setCommMembers] = useState<any[]>([]);
  const [commMessages, setCommMessages] = useState<any[]>([]);
  const [newCommMessage, setNewCommMessage] = useState("");

  // Assessment builder state
  const [assessTitle, setAssessTitle] = useState("");
  const [assessReq, setAssessReq] = useState("");
  const [assessSkills, setAssessSkills] = useState("Next.js, TypeScript");
  const [assessLevel, setAssessLevel] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [assessPassing, setAssessPassing] = useState(75);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [assessResults, setAssessResults] = useState<any[]>([]);

  const loadAll = useCallback(async () => {
    const [pRes, fRes, cRes, aRes, meRes] = await Promise.all([
      fetch("/api/projects"),
      fetch("/api/freelancers"),
      fetch("/api/communities"),
      fetch("/api/assessments"),
      fetch("/api/auth/me"),
    ]);
    const [pJson, fJson, cJson, aJson, meJson] = await Promise.all([
      pRes.json(),
      fRes.json(),
      cRes.json(),
      aRes.json(),
      meRes.json(),
    ]);
    const projList = pJson.data ?? [];
    setProjects(projList);
    if (projList.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projList[0].id);
    }
    setFreelancers(fJson.data ?? []);
    const commList = cJson.data ?? [];
    setCommunities(commList);
    if (commList.length > 0 && !selectedCommId) {
      setSelectedCommId(commList[0].id);
    }
    setAssessments(aJson.data ?? []);
    if (meJson.data?.profile) {
      setAgencyProfile(meJson.data.profile);
    }
  }, [selectedProjectId, selectedCommId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const loadProjectDetails = useCallback(async (projectId: string) => {
    if (!projectId) return;
    const [tRes, mRes, bRes] = await Promise.all([
      fetch(`/api/projects/${projectId}/tasks`),
      fetch(`/api/projects/${projectId}/messages`),
      fetch(`/api/projects/${projectId}/brief`),
    ]);
    const [tJson, mJson, bJson] = await Promise.all([
      tRes.json(),
      mRes.json(),
      bRes.json(),
    ]);
    setTasks(tJson.data ?? []);
    setProjectMessages(mJson.data ?? []);
    if (bJson.data?.structured_data?.completenessScore !== undefined) {
      setStructuredBrief(bJson.data.structured_data);
      setRawInstructions(bJson.data.raw_prompt ?? "");
    } else {
      setStructuredBrief(null);
    }
  }, []);

  useEffect(() => {
    if (selectedProjectId) loadProjectDetails(selectedProjectId);
  }, [selectedProjectId, loadProjectDetails]);

  useEffect(() => {
    if (!selectedCommId) return;
    Promise.all([
      fetch(`/api/communities/${selectedCommId}/members`).then((r) => r.json()),
      fetch(`/api/communities/${selectedCommId}/messages`).then((r) => r.json()),
    ]).then(([mem, msg]) => {
      setCommMembers(mem.data ?? []);
      setCommMessages(msg.data ?? []);
    });
  }, [selectedCommId]);

  function notify(type: "ok" | "err", text: string) {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newProjTitle,
        status: "open",
        budgetMin: newProjBudgetMin ? Number(newProjBudgetMin) : null,
        budgetMax: newProjBudgetMax ? Number(newProjBudgetMax) : null,
      }),
    });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Failed to create project.");
    setNewProjTitle("");
    setNewProjBudgetMin("");
    setNewProjBudgetMax("");
    setSelectedProjectId(json.data.id);
    notify("ok", "Project created.");
    loadAll();
  }

  async function handleAssignFreelancer(projectId: string, freelancerId: string) {
    if (!freelancerId) return;
    const res = await fetch(`/api/projects/${projectId}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ freelancerId }),
    });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Failed to assign freelancer.");
    notify("ok", "Freelancer assigned and project moved to In Progress.");
    loadAll();
  }

  async function handleStructureBrief() {
    if (!rawInstructions.trim()) return notify("err", "Enter rough instructions first.");
    setBriefLoading(true);
    setAiNotice(null);
    try {
      const res = await fetch("/api/ai/brief/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId || undefined,
          rawInstructions,
        }),
      });
      const json = await res.json();
      if (!res.ok) return notify("err", json?.error?.message ?? "Structuring failed.");
      setStructuredBrief(json.data.brief);
      if (json.data.notice) setAiNotice(json.data.notice);
      notify("ok", "Brief structured! Review missing fields & answer clarifications.");
    } finally {
      setBriefLoading(false);
    }
  }

  async function handleRefineBrief() {
    if (!structuredBrief) return;
    const answers = Object.entries(clarificationInputs)
      .filter(([, ans]) => ans.trim().length > 0)
      .map(([questionId, answer]) => ({ questionId, answer }));

    if (answers.length === 0) {
      return notify("err", "Answer at least one clarification question first.");
    }

    setBriefLoading(true);
    try {
      const res = await fetch("/api/ai/brief/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId || undefined,
          currentBrief: structuredBrief,
          clarificationAnswers: answers,
        }),
      });
      const json = await res.json();
      if (!res.ok) return notify("err", json?.error?.message ?? "Refinement failed.");
      setStructuredBrief(json.data.brief);
      setClarificationInputs({});
      notify("ok", `Brief updated! Readiness score: ${json.data.brief.completenessScore}%`);
    } finally {
      setBriefLoading(false);
    }
  }

  async function handleApproveBrief() {
    if (!selectedProjectId) return notify("err", "Select a project first.");
    const res = await fetch(`/api/projects/${selectedProjectId}/brief/approve`, {
      method: "POST",
    });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Approval failed.");
    notify("ok", "Project brief approved and published to assigned freelancers!");
    loadAll();
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProjectId || !newTaskTitle.trim()) return;
    const res = await fetch(`/api/projects/${selectedProjectId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTaskTitle }),
    });
    if (!res.ok) return notify("err", "Failed to create task.");
    setNewTaskTitle("");
    loadProjectDetails(selectedProjectId);
  }

  async function handleTaskStatus(taskId: string, status: string) {
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadProjectDetails(selectedProjectId);
  }

  async function handleSendProjectMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProjectId || !newMessage.trim()) return;
    const res = await fetch(`/api/projects/${selectedProjectId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newMessage }),
    });
    if (!res.ok) return notify("err", "Failed to send message.");
    setNewMessage("");
    loadProjectDetails(selectedProjectId);
  }

  async function handleCreateCommunity(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/communities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: commName,
        category: commCategory,
        description: commDesc,
      }),
    });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Failed to create community.");
    setCommName("");
    setCommDesc("");
    setSelectedCommId(json.data.id);
    notify("ok", "Community created.");
    loadAll();
  }

  async function handleSendCommMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCommId || !newCommMessage.trim()) return;
    await fetch(`/api/communities/${selectedCommId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newCommMessage }),
    });
    setNewCommMessage("");
    const m = await fetch(`/api/communities/${selectedCommId}/messages`).then((r) => r.json());
    setCommMessages(m.data ?? []);
  }

  async function handleGenerateAssessment() {
    const skills = assessSkills.split(",").map((s) => s.trim()).filter(Boolean);
    const res = await fetch("/api/ai/assessment/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agencyRequirements: assessReq || "Practical evaluation of core deliverables and quality standards.",
        requiredSkills: skills.length ? skills : ["General"],
        desiredSkillLevel: assessLevel,
        passingThreshold: assessPassing,
        questionCount: 4,
        rubric: [
          { criterion: "Technical Execution", weight: 50, description: "Accuracy and production readiness" },
          { criterion: "Brief Adherence", weight: 50, description: "Meets constraints and acceptance criteria" },
        ],
      }),
    });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Failed to generate assessment.");
    setGeneratedQuestions(json.data.questions ?? []);
    notify("ok", "Assessment questions generated! Review and click Publish.");
  }

  async function handlePublishAssessment() {
    const skills = assessSkills.split(",").map((s) => s.trim()).filter(Boolean);
    const res = await fetch("/api/assessments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        communityId: selectedCommId || null,
        title: assessTitle || `${skills[0] ?? "Skill"} Assessment`,
        description: assessReq,
        skillTags: skills.length ? skills : ["General"],
        difficulty: assessLevel,
        passingScore: assessPassing,
        questions: generatedQuestions,
        isPublished: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Failed to publish assessment.");
    setGeneratedQuestions([]);
    setAssessTitle("");
    notify("ok", "Assessment published to freelancers.");
    loadAll();
  }

  async function handleViewResults(assessmentId: string) {
    const res = await fetch(`/api/assessments/${assessmentId}/results`);
    const json = await res.json();
    setAssessResults(json.data ?? []);
  }

  async function handleSaveAgencyProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/agencies/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName: agencyProfile.company_name,
        tagline: agencyProfile.tagline,
        description: agencyProfile.description,
        industry: agencyProfile.industry,
        teamSize: agencyProfile.team_size,
        location: agencyProfile.location,
        websiteUrl: agencyProfile.website_url || null,
      }),
    });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Profile update failed.");
    notify("ok", "Agency profile updated.");
  }

  const tabs: NavTab[] = [
    { id: "projects", label: "Projects", icon: <Briefcase className="h-4 w-4" /> },
    { id: "brief-builder", label: "AI Brief Builder", icon: <Sparkles className="h-4 w-4" /> },
    { id: "assessments", label: "Skill Assessments", icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: "communities", label: "Communities", icon: <Users className="h-4 w-4" /> },
    { id: "tasks", label: "Tasks & Chat", icon: <ListTodo className="h-4 w-4" /> },
    { id: "profile", label: "Agency Profile", icon: <Building2 className="h-4 w-4" /> },
  ];

  return (
    <DashboardShell
      role="agency"
      fullName={user.fullName}
      email={user.email}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            banner.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* PROJECTS TAB */}
      {activeTab === "projects" && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Create a New Project"
              description="Create a project, structure its brief with AI, and assign a verified freelancer."
            />
            <CardContent>
              <form onSubmit={handleCreateProject} className="grid gap-3 sm:grid-cols-4">
                <input
                  required
                  value={newProjTitle}
                  onChange={(e) => setNewProjTitle(e.target.value)}
                  placeholder="Project title (e.g. Launch Reel)"
                  className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  value={newProjBudgetMin}
                  onChange={(e) => setNewProjBudgetMin(e.target.value)}
                  placeholder="Min budget ($)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <Button type="submit">Create Project</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title={`Your Projects (${projects.length})`} />
            <CardContent className="space-y-3">
              {projects.length === 0 ? (
                <p className="text-sm text-slate-500">No projects yet. Create one above.</p>
              ) : (
                projects.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-slate-900">{p.title}</h4>
                        <Badge tone={p.status === "in_progress" ? "info" : "neutral"}>
                          {p.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Budget: {p.budget_min ? `$${p.budget_min}` : "TBD"} –{" "}
                        {p.budget_max ? `$${p.budget_max}` : "TBD"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={p.freelancer_id ?? ""}
                        onChange={(e) => handleAssignFreelancer(p.id, e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      >
                        <option value="">Assign freelancer...</option>
                        {freelancers.map((f) => (
                          <option key={f.user_id} value={f.user_id}>
                            {f.users?.full_name || f.users?.email} ({(f.skills ?? []).slice(0, 2).join(", ")})
                          </option>
                        ))}
                      </select>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedProjectId(p.id);
                          setActiveTab("brief-builder");
                        }}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Open Brief
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* AI BRIEF BUILDER TAB */}
      {activeTab === "brief-builder" && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="AI Project Structuring Agent"
              description="Paste messy agency notes. Missing deadlines, budgets, and deliverables are flagged—never invented."
              action={
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                >
                  <option value="">Select project to save brief...</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              }
            />
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {SAMPLE_MESSY_PROMPTS.map((s) => (
                  <Button
                    key={s.label}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setRawInstructions(s.text)}
                  >
                    {s.label}
                  </Button>
                ))}
              </div>
              <textarea
                rows={4}
                value={rawInstructions}
                onChange={(e) => setRawInstructions(e.target.value)}
                placeholder="Paste messy client/agency instructions here..."
                className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-slate-900 focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button onClick={handleStructureBrief} disabled={briefLoading}>
                  <Sparkles className="h-4 w-4" />
                  {briefLoading ? "Analyzing..." : "Structure Brief with AI"}
                </Button>
                {aiNotice && (
                  <span className="text-xs text-amber-700 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {aiNotice}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          {structuredBrief && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: 15-field Readiness & Brief View */}
              <Card className="lg:col-span-7">
                <CardHeader
                  title={`Structured Brief (Readiness: ${structuredBrief.completenessScore}%)`}
                  description={`Status: ${structuredBrief.readinessStatus.replace(/_/g, " ")}`}
                  action={
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={handleApproveBrief}
                      disabled={!selectedProjectId}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve &amp; Publish
                    </Button>
                  }
                />
                <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                  {BRIEF_FIELD_LABELS.map(({ key, label }) => {
                    const f = structuredBrief[key] as any;
                    if (!f || typeof f !== "object") return null;
                    const tone =
                      f.status === "confirmed"
                        ? "success"
                        : f.status === "unclear"
                        ? "warning"
                        : f.status === "not_applicable"
                        ? "neutral"
                        : "danger";
                    const displayVal = Array.isArray(f.value)
                      ? f.value.join(", ")
                      : f.value && typeof f.value === "object"
                      ? `${f.value.amount ?? "TBD"} ${f.value.currency ?? ""} (${f.value.pricingModel})`
                      : f.value;

                    return (
                      <div key={String(key)} className="rounded-lg border border-slate-200 p-3 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">{label}</span>
                          <Badge tone={tone}>{f.status}</Badge>
                        </div>
                        <p className="mt-1 text-slate-700">
                          {displayVal || <span className="italic text-slate-400">Not provided</span>}
                        </p>
                        {f.unclearReason && (
                          <p className="mt-1 text-xs text-amber-700">{f.unclearReason}</p>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Right: Clarification Questions */}
              <Card className="lg:col-span-5">
                <CardHeader
                  title={`Clarification Questions (${structuredBrief.clarificationQuestions.length})`}
                  description="Answer missing items to reach 100% readiness."
                />
                <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
                  {structuredBrief.clarificationQuestions.length === 0 ? (
                    <div className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
                      All required fields are confirmed! Click &ldquo;Approve &amp; Publish&rdquo; to share with freelancers.
                    </div>
                  ) : (
                    <>
                      {structuredBrief.clarificationQuestions.map((q) => (
                        <div key={q.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase text-slate-500">
                              {q.field}
                            </span>
                            <Badge tone={q.priority === "blocking" ? "danger" : "warning"}>
                              {q.priority}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium text-slate-900">{q.question}</p>
                          {q.suggestedOptions.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {q.suggestedOptions.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setClarificationInputs((prev) => ({
                                      ...prev,
                                      [q.id]: opt,
                                    }))
                                  }
                                  className="rounded-full border border-slate-300 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700 hover:bg-slate-100"
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                          <input
                            value={clarificationInputs[q.id] ?? ""}
                            onChange={(e) =>
                              setClarificationInputs((prev) => ({
                                ...prev,
                                [q.id]: e.target.value,
                              }))
                            }
                            placeholder="Type answer..."
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                          />
                        </div>
                      ))}
                      <Button onClick={handleRefineBrief} className="w-full" disabled={briefLoading}>
                        Update Brief with Answers
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* ASSESSMENTS TAB */}
      {activeTab === "assessments" && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="AI Skill Assessment Builder"
              description="Define required skills, rubric, and passing threshold, then generate practical questions."
            />
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  value={assessTitle}
                  onChange={(e) => setAssessTitle(e.target.value)}
                  placeholder="Assessment title"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  value={assessSkills}
                  onChange={(e) => setAssessSkills(e.target.value)}
                  placeholder="Skills (comma-separated)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={assessLevel}
                    onChange={(e) => setAssessLevel(e.target.value as any)}
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <input
                    type="number"
                    value={assessPassing}
                    onChange={(e) => setAssessPassing(Number(e.target.value))}
                    className="w-20 rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                    title="Passing score %"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                value={assessReq}
                onChange={(e) => setAssessReq(e.target.value)}
                placeholder="Describe what the freelancer must demonstrate..."
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
              <div className="flex gap-3">
                <Button variant="outline" onClick={handleGenerateAssessment}>
                  <Sparkles className="h-4 w-4" />
                  Generate Questions
                </Button>
                {generatedQuestions.length > 0 && (
                  <Button onClick={handlePublishAssessment}>
                    Publish Assessment ({generatedQuestions.length} questions)
                  </Button>
                )}
              </div>

              {generatedQuestions.length > 0 && (
                <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  {generatedQuestions.map((q, idx) => (
                    <div key={q.id} className="text-sm">
                      <span className="font-semibold">Q{idx + 1} ({q.type}):</span> {q.prompt}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title={`Published Assessments (${assessments.length})`} />
            <CardContent className="space-y-3">
              {assessments.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3.5">
                  <div>
                    <h4 className="font-semibold text-slate-900">{a.title}</h4>
                    <p className="text-xs text-slate-500">
                      {(a.skill_tags ?? []).join(", ")} • Pass: {a.passing_score}%
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleViewResults(a.id)}>
                    View Submissions
                  </Button>
                </div>
              ))}

              {assessResults.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-200 pt-4">
                  <h5 className="text-sm font-semibold">Submission Results</h5>
                  {assessResults.map((r) => (
                    <div key={r.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
                      <span>Freelancer: {r.freelancer_id.slice(0, 8)}...</span>
                      <span>
                        Score: {r.score}/{r.max_score}{" "}
                        <Badge tone={r.passed ? "success" : "danger"}>
                          {r.passed ? "Passed" : "Needs Review"}
                        </Badge>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* COMMUNITIES TAB */}
      {activeTab === "communities" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader title="Create Community" />
            <CardContent>
              <form onSubmit={handleCreateCommunity} className="space-y-3">
                <input
                  required
                  value={commName}
                  onChange={(e) => setCommName(e.target.value)}
                  placeholder="Community name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  value={commCategory}
                  onChange={(e) => setCommCategory(e.target.value)}
                  placeholder="Category (e.g. design, video, engineering)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={commDesc}
                  onChange={(e) => setCommDesc(e.target.value)}
                  placeholder="Community requirements & description"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
                <Button type="submit" className="w-full">Create Community</Button>
              </form>

              <div className="mt-6 space-y-2">
                <h4 className="text-xs font-semibold uppercase text-slate-500">Your Communities</h4>
                {communities.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCommId(c.id)}
                    className={`w-full rounded-lg border p-3 text-left text-sm ${
                      selectedCommId === c.id ? "border-slate-900 bg-slate-50" : "border-slate-200"
                    }`}
                  >
                    <div className="font-semibold">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.category}</div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title={`Community Channel (${commMembers.length} members)`}
              description="Coordinate with verified community members."
            />
            <CardContent className="space-y-4">
              <div className="h-64 space-y-2 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
                {commMessages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-white p-2.5 text-sm border border-slate-100">
                    <span className="font-semibold text-slate-900">
                      {m.users?.full_name || "Member"}:
                    </span>{" "}
                    <span className="text-slate-700">{m.content}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendCommMessage} className="flex gap-2">
                <input
                  value={newCommMessage}
                  onChange={(e) => setNewCommMessage(e.target.value)}
                  placeholder="Write a message to community..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <Button type="submit">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TASKS & CHAT TAB */}
      {activeTab === "tasks" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Project Tasks"
              action={
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              }
            />
            <CardContent className="space-y-4">
              <form onSubmit={handleCreateTask} className="flex gap-2">
                <input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add task..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <Button type="submit">Add</Button>
              </form>
              <div className="space-y-2">
                {tasks.map((t) => (
                  <div key={t.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm">
                    <span>{t.title}</span>
                    <select
                      value={t.status}
                      onChange={(e) => handleTaskStatus(t.id, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">In Review</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Project Messages" />
            <CardContent className="space-y-4">
              <div className="h-64 space-y-2 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
                {projectMessages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-white p-2.5 text-sm border border-slate-100">
                    <span className="font-semibold">{m.users?.full_name || "User"}:</span>{" "}
                    {m.content}
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendProjectMessage} className="flex gap-2">
                <input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Send project update..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <Button type="submit"><Send className="h-4 w-4" /></Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* AGENCY PROFILE TAB */}
      {activeTab === "profile" && (
        <Card>
          <CardHeader title="Agency Profile" />
          <CardContent>
            <form onSubmit={handleSaveAgencyProfile} className="grid gap-4 sm:grid-cols-2">
              <input
                value={agencyProfile.company_name ?? ""}
                onChange={(e) => setAgencyProfile({ ...agencyProfile, company_name: e.target.value })}
                placeholder="Company Name"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={agencyProfile.tagline ?? ""}
                onChange={(e) => setAgencyProfile({ ...agencyProfile, tagline: e.target.value })}
                placeholder="Tagline"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={agencyProfile.industry ?? ""}
                onChange={(e) => setAgencyProfile({ ...agencyProfile, industry: e.target.value })}
                placeholder="Industry"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={agencyProfile.location ?? ""}
                onChange={(e) => setAgencyProfile({ ...agencyProfile, location: e.target.value })}
                placeholder="Location"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={agencyProfile.description ?? ""}
                onChange={(e) => setAgencyProfile({ ...agencyProfile, description: e.target.value })}
                placeholder="Agency description"
                className="sm:col-span-2 rounded-lg border border-slate-300 p-3 text-sm"
              />
              <div>
                <Button type="submit">Save Agency Profile</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
