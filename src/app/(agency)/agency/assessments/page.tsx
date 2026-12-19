"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, CheckCircle2, Clock, Eye, FileCheck2, Plus, RefreshCw, Send, Sparkles, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";

type SubmissionStatus =
  "invited" | "not_started" | "in_progress" | "submitted" | "under_review" | "passed" | "not_passed";

interface GeneratedQuestion {
  id: string;
  type: "mcq" | "short_answer" | "scenario" | "practical" | "file_submission";
  prompt: string;
  options?: string[];
  points: number;
}

interface SubmissionCard {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  freelancerName: string;
  freelancerEmail: string;
  skillsEvaluated: string[];
  status: SubmissionStatus;
  submittedAt?: string;
  timeTakenMinutes?: number;
  score?: number;
  aiFeedback?: string;
  reviewerComments?: string;
  submissionText?: string;
}

const STATUS_META: Record<
  SubmissionStatus,
  { label: string; variant: "default" | "blue" | "warning" | "success" | "danger" }
> = {
  invited: { label: "Invited", variant: "default" },
  not_started: { label: "Not Started", variant: "default" },
  in_progress: { label: "In Progress", variant: "blue" },
  submitted: { label: "Submitted", variant: "warning" },
  under_review: { label: "Under Review", variant: "warning" },
  passed: { label: "Passed", variant: "success" },
  not_passed: { label: "Not Passed", variant: "danger" },
};

export default function AgencyAssessmentsPage() {
  const [activeTab, setActiveTab] = useState<"create" | "review" | "published">("create");

  // AI Creation Inputs
  const [skillPrompt, setSkillPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  // Editable Overview
  const [asmTitle, setAsmTitle] = useState("");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [proficiency, setProficiency] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [objectives, setObjectives] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [criteriaText, setCriteriaText] = useState("");

  // Editable Practical Test
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);

  // Publishing Options
  const [publishMode, setPublishMode] = useState<"community" | "freelancers">("community");
  const [communities, setCommunities] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState("");
  const [freelancers, setFreelancers] = useState<Array<{ id: string; name: string; role: string }>>([]);
  const [selectedFreelancerIds, setSelectedFreelancerIds] = useState<string[]>([]);
  const [publishing, setPublishing] = useState(false);

  // Published assessments & Submissions review
  const [assessments, setAssessments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionCard[]>([]);
  const [activeSubmission, setActiveSubmission] = useState<SubmissionCard | null>(null);
  const [candidate, setCandidate] = useState("");
  const [decision, setDecision] = useState("all");
  const [since, setSince] = useState("");
  useEffect(() => {
    if (activeTab === "published" && location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "center" });
    }
  }, [activeTab, assessments]);
  const [target, setTarget] = useState("");
  const filtered = submissions.filter(
    (s) =>
      (!target || target === s.assessmentId) &&
      [s.freelancerName, s.assessmentTitle, ...s.skillsEvaluated]
        .join(" ")
        .toLowerCase()
        .includes(candidate.toLowerCase()) &&
      (decision === "all" || decision === s.status || (decision === "pending" && ["submitted","under_review"].includes(s.status))) &&
      (!since || String(s.submittedAt ?? "").slice(0, 10) >= since),
  );
  const [manualScore, setManualScore] = useState<number>(0);
  const [reviewerNote, setReviewerNote] = useState("");
  const [decisionStatus, setDecisionStatus] = useState<SubmissionStatus>("passed");

  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function inspectSubmission(s: SubmissionCard) {
    setActiveSubmission(s);
    setManualScore(s.score ?? 0);
    setReviewerNote(s.reviewerComments ?? "");
    setDecisionStatus(s.status === "submitted" ? "under_review" : s.status);
  }

  useEffect(() => {
    const id = new URLSearchParams(location.search).get("submission");
    const row = submissions.find((entry) => entry.id === id);
    if (row) inspectSubmission(row);
  }, [submissions]);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        setCommunities((ds.communities ?? []).map((c) => ({ id: c.id, name: c.name })));
        if (ds.communities?.length) setSelectedCommunityId(ds.communities[0].id);
        setFreelancers([
          { id: "demo-f1", name: ds.freelancerProfile.name, role: ds.freelancerProfile.headline },
          { id: "demo-f2", name: "Rohan Verma", role: "Video Editor & Reels Specialist" },
          { id: "demo-f3", name: "Priya Sharma", role: "Senior UI/UX Designer" },
        ]);
        setAssessments(ds.assessments);
        setSubmissions((ds.assessmentSubmissions ?? []) as SubmissionCard[]);
        return;
      }

      const [cRes, fRes, aRes] = await Promise.all([
        fetch("/api/communities", { credentials: "include", cache: "no-store" }),
        fetch("/api/freelancers", { credentials: "include", cache: "no-store" }),
        fetch("/api/assessments", { credentials: "include", cache: "no-store" }),
      ]);
      if (cRes.ok) {
        const cList = (await cRes.json())?.data ?? [];
        setCommunities(cList.map((c: any) => ({ id: c.id, name: c.name })));
        if (cList.length > 0) setSelectedCommunityId(cList[0].id);
      }
      if (fRes.ok) {
        const fList = (await fRes.json())?.data ?? [];
        setFreelancers(
          fList.map((f: any) => ({
            id: f.user_id,
            name: f.users?.full_name || f.users?.email || "Freelancer",
            role: f.headline || "BriefSetu Freelancer",
          })),
        );
      }
      if (aRes.ok) {
        const aList = (await aRes.json())?.data ?? [];
        setAssessments(aList);
        const response = await fetch("/api/assessments?submissions", { cache: "no-store" });
        if (!response.ok) throw Error("Cannot load submissions");
        const items: SubmissionCard[] = (await response.json()).data;
        setSubmissions(items);
      }
    } catch {
      setError("Failed to load assessments workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setTarget(new URLSearchParams(location.search).get("assessment") ?? "");
    if(new URLSearchParams(location.search).get("status")==="pending") setDecision("pending");
    const tab = new URLSearchParams(location.search).get("tab");
    if (tab === "published" || tab === "review") setActiveTab(tab);
    loadWorkspace();
  }, [loadWorkspace]);

  const handleGenerateWithAI = async () => {
    if (!skillPrompt.trim()) {
      setError("Describe the skills you need first.");
      return;
    }
    setGenerating(true);
    setError(null);
    setNotice(null);

    const lower = skillPrompt.toLowerCase();
    const isVideo = lower.includes("video") || lower.includes("premiere") || lower.includes("reel");

    try {
      if (!getDemoRole()) {
        const res = await fetch("/api/ai/assessment/generate", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            agencyRequirements: skillPrompt,
            requiredSkills: skillPrompt
              .split(/[,.;]+/)
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 5),
            desiredSkillLevel: proficiency,
            passingThreshold: 75,
            questionCount: 3,
            rubric: [
              { criterion: "Technical Execution & Tooling", weight: 40, description: skillPrompt },
              { criterion: "Storytelling / Problem Solving", weight: 35, description: "Clarity & structure" },
              { criterion: "Delivery & Communication", weight: 25, description: "Rationale & format compliance" },
            ],
          }),
        });
        if (res.ok) {
          const json = await res.json();
          const d = json?.data;
          if (d) {
            const skills = [
              ...new Set<string>((d.questions ?? []).map((q: { skill: string }) => q.skill).filter(Boolean)),
            ];
            setAsmTitle(d.title || (skills[0] || skillPrompt.slice(0, 60)) + " · Practical assessment");
            setRequiredSkills(skills.join(", "));
            setObjectives(d.objectives || skillPrompt);
            setDurationMinutes(d.durationMinutes || 45);
            setCriteriaText(
              (d.rubric ?? [])
                .map((item: { weight: number; criterion: string }) => item.weight + "% " + item.criterion)
                .join(" · "),
            );
            if (Array.isArray(d.questions) && d.questions.length > 0) {
              setQuestions(d.questions);
              setNotice(
                d.aiMode === "llm"
                  ? "Review the generated draft before publishing."
                  : "AI unavailable. Review this rule-based draft before publishing.",
              );
              return;
            }
          }
        }
      }

      // Tailored structured generation (works in Demo Mode and as fallback)
      if (!getDemoRole()) {
        setError("Assessment generation unavailable. Check AI configuration or requirements.");
        return;
      }
      if (isVideo) {
        setAsmTitle("Short-Form Social Reel & Premiere Pro Practical Assessment");
        setRequiredSkills("Premiere Pro, Storytelling, Transitions, Color Grading, Instagram Reels (9:16)");
        setObjectives(
          "Verify rhythmic pacing, clean transitions, color consistency, and ability to explain creative cuts.",
        );
        setDurationMinutes(60);
        setCriteriaText(
          "40% Pacing & Transitions • 30% Color Grading & Audio Sync • 20% Hook & Storytelling • 10% Export Specs (9:16, MP4)",
        );
        setQuestions([
          {
            id: "q1",
            type: "practical",
            prompt:
              "Edit a 25–30 second vertical 9:16 sample reel using beat-synced cuts, smooth speed-ramp transitions, and Lumetri color grading.",
            points: 50,
          },
          {
            id: "q2",
            type: "file_submission",
            prompt:
              "Upload your exported 1080x1920 MP4 render and Premiere Pro project file (.prproj) or timeline screenshot.",
            points: 25,
          },
          {
            id: "q3",
            type: "short_answer",
            prompt:
              "Explain your hook choice in the first 3 seconds, transition timing, and color-grading LUT/curve decisions.",
            points: 25,
          },
        ]);
      } else {
        setAsmTitle(`Practical Assessment: ${skillPrompt.slice(0, 48)}`);
        setRequiredSkills(
          skillPrompt
            .split(/[,.;]+/)
            .slice(0, 4)
            .map((s) => s.trim())
            .filter(Boolean)
            .join(", ") || "Core Skill",
        );
        setObjectives(
          "Assess hands-on problem solving, tool fluency, and structured communication under realistic project constraints.",
        );
        setDurationMinutes(45);
        setCriteriaText("45% Practical Task Accuracy • 35% Architecture / Craft • 20% Clear Rationale");
        setQuestions([
          {
            id: "q1",
            type: "practical",
            prompt: `Complete a real-world mini-deliverable demonstrating: ${skillPrompt}`,
            points: 50,
          },
          {
            id: "q2",
            type: "scenario",
            prompt:
              "A client provides incomplete assets 24 hours before launch. Outline your triage plan and quality checklist.",
            points: 25,
          },
          {
            id: "q3",
            type: "file_submission",
            prompt: "Attach your work sample, repository link, or deliverable file with brief notes.",
            points: 25,
          },
        ]);
      }
      setNotice("Review the generated draft before publishing.");
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!asmTitle.trim() || questions.length === 0) {
      setError("Generate or enter an assessment title and at least one practical task.");
      return;
    }
    setPublishing(true);
    setError(null);
    setNotice(null);

    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const newId = `demo-asm-${Date.now()}`;
        ds.assessments.unshift({
          id: newId,
          title: asmTitle,
          projectId: ds.projects[0]?.id ?? "demo-proj-1",
          difficulty: proficiency,
          passingScore: 75,
          timeLimitMinutes: durationMinutes,
          questions: questions.map((q) => ({
            id: q.id,
            type: q.type === "mcq" ? "mcq" : q.type === "short_answer" ? "short_answer" : "practical",
            prompt: q.prompt,
            options: q.options,
            points: q.points,
          })),
        });

        if (publishMode === "freelancers" && selectedFreelancerIds.length > 0) {
          const invitedCards: SubmissionCard[] = selectedFreelancerIds.map((fid) => {
            const f = freelancers.find((x) => x.id === fid);
            return {
              id: `sub-${Date.now()}-${fid}`,
              assessmentId: newId,
              assessmentTitle: asmTitle,
              freelancerName: f?.name || "Invited Freelancer",
              freelancerEmail: "invited@demo.local",
              skillsEvaluated: requiredSkills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              status: "invited",
            };
          });
          ds.assessmentSubmissions = [...invitedCards, ...(ds.assessmentSubmissions ?? [])];
          setSubmissions(ds.assessmentSubmissions as SubmissionCard[]);
        }

        ds.notifications.unshift({
          id: `notif-${Date.now()}`,
          type: "assignment_invite",
          title: `Published Assessment: ${asmTitle}`,
          description:
            publishMode === "community"
              ? `Published to community for eligible members.`
              : `Sent assessment invitations to ${selectedFreelancerIds.length} freelancer(s).`,
          createdAt: new Date().toISOString(),
          read: false,
          requiresResponse: false,
          responseStatus: "info",
        });

        saveDemoState(ds);
        setAssessments(ds.assessments);
        setNotice(
          publishMode === "community"
            ? `Assessment "${asmTitle}" published to community and members notified.`
            : `Assessment invitations sent to ${selectedFreelancerIds.length || 1} freelancer(s).`,
        );
        return;
      }

      if (publishMode === "community" ? !selectedCommunityId : !selectedFreelancerIds.length)
        throw Error("Select a destination first.");
      const res = await fetch("/api/assessments", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: asmTitle,
          description: `${objectives}\n\nCriteria: ${criteriaText}`,
          skillTags: requiredSkills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          difficulty: proficiency,
          passingScore: 75,
          timeLimitMinutes: durationMinutes,
          communityId: publishMode === "community" && selectedCommunityId ? selectedCommunityId : undefined,
          questions,
          invitedIds: publishMode === "freelancers" ? selectedFreelancerIds : undefined,
          isPublished: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Failed to publish assessment.");
      setAssessments((prev) => [json.data, ...prev]);
      setNotice(
        publishMode === "community"
          ? `Assessment "${asmTitle}" published to selected community.`
          : `Assessment "${asmTitle}" published and invitations recorded.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish assessment.");
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveReviewDecision = async () => {
    if (!activeSubmission) return;
    const updated: SubmissionCard = {
      ...activeSubmission,
      score: manualScore,
      reviewerComments: reviewerNote,
      status: decisionStatus,
    };
    if (!getDemoRole()) {
      const response = await fetch("/api/assessments/" + updated.assessmentId + "/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: updated.id,
          status: decisionStatus,
          note: reviewerNote,
          score: manualScore,
        }),
      }).catch(() => null);
      if (!response?.ok) {
        setError(
          (await response?.json().catch(() => null))?.error?.message ?? "Review not saved. Check your connection.",
        );
        return;
      }
    }
    setSubmissions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setActiveSubmission(updated);
    if (getDemoRole()) {
      const ds = loadDemoState();
      ds.assessmentSubmissions = (ds.assessmentSubmissions ?? []).map((s) => (s.id === updated.id ? updated : s));
      saveDemoState(ds);
    }
    setNotice(
      `Saved review decision (${STATUS_META[decisionStatus].label}, ${manualScore}%) for ${updated.freelancerName}.`,
    );
  };

  return (
    <AppShell
      role="agency"
      title="Skill Assessments"
      subtitle="Generate practical tests with AI, publish to communities or freelancers, and review submissions"
      actions={
        <Button size="sm" variant="outline" onClick={loadWorkspace} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6">
          {notice && <SuccessBanner message={notice} />}
          {error && <ErrorState message={error} onRetry={loadWorkspace} />}

          {/* Unified Section Switcher */}
          <div className="flex flex-wrap gap-2 border-b border-slate-700/40 pb-3">
            <Button
              size="sm"
              variant={activeTab === "create" ? "primary" : "outline"}
              onClick={() => setActiveTab("create")}
            >
              <Sparkles className="h-3.5 w-3.5" /> Create &amp; Publish
            </Button>
            <Button
              size="sm"
              variant={activeTab === "review" ? "primary" : "outline"}
              onClick={() => setActiveTab("review")}
            >
              <FileCheck2 className="h-3.5 w-3.5" /> Review Submissions ({submissions.length})
            </Button>
            <Button
              size="sm"
              variant={activeTab === "published" ? "primary" : "outline"}
              onClick={() => setActiveTab("published")}
            >
              <Award className="h-3.5 w-3.5" /> Active Assessments ({assessments.length})
            </Button>
          </div>

          {activeTab === "create" && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: Prompt + Editable Overview + Practical Test */}
              <div className="lg:col-span-8 space-y-5">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Sparkles className="h-4 w-4 text-cyan-400" />
                      1. Describe Required Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Textarea
                      rows={3}
                      value={skillPrompt}
                      onChange={(e) => setSkillPrompt(e.target.value)}
                      placeholder='Example: "I need a video editor who understands Premiere Pro, storytelling, short-form content, transitions, colour grading, and social media reels."'
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-slate-400">Proficiency:</span>
                        {(["beginner", "intermediate", "advanced"] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setProficiency(lvl)}
                            className={`rounded-md px-2.5 py-1 capitalize text-xs font-medium ${
                              proficiency === lvl
                                ? "bg-indigo-600 text-white"
                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                      <Button size="sm" onClick={handleGenerateWithAI} disabled={generating}>
                        <Sparkles className="h-3.5 w-3.5" />
                        {generating ? "Generating..." : "Generate Overview & Practical Test"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Editable Assessment Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">2. Editable Assessment Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold uppercase text-slate-400">Assessment Title</label>
                      <Input
                        value={asmTitle}
                        onChange={(e) => setAsmTitle(e.target.value)}
                        placeholder="e.g. Short-Form Video Editor Practical Test"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase text-slate-400">Required Skills</label>
                      <Input
                        value={requiredSkills}
                        onChange={(e) => setRequiredSkills(e.target.value)}
                        placeholder="Premiere Pro, Color Grading, Reels..."
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase text-slate-400">Duration (Minutes)</label>
                      <Input
                        type="number"
                        min={10}
                        max={240}
                        value={durationMinutes}
                        onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
                        className="mt-1"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold uppercase text-slate-400">
                        Evaluation Objectives
                      </label>
                      <Textarea
                        rows={2}
                        value={objectives}
                        onChange={(e) => setObjectives(e.target.value)}
                        placeholder="What real-world capability this assessment validates..."
                        className="mt-1"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold uppercase text-slate-400">
                        Criteria &amp; Scoring Breakdown
                      </label>
                      <Input
                        value={criteriaText}
                        onChange={(e) => setCriteriaText(e.target.value)}
                        placeholder="40% Execution • 35% Craft • 25% Rationale"
                        className="mt-1"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Editable Practical Test Tasks */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base">3. Practical Skill Test ({questions.length} tasks)</CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setQuestions((prev) => [
                          ...prev,
                          {
                            id: `q-${Date.now()}`,
                            type: "practical",
                            prompt: "Describe or upload a practical sample demonstrating the requested skill.",
                            points: 25,
                          },
                        ])
                      }
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Task
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {questions.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">
                        Click &quot;Generate Overview &amp; Practical Test&quot; above to build profession-specific
                        tasks.
                      </p>
                    ) : (
                      questions.map((q, idx) => (
                        <div key={q.id} className="rounded-xl border border-slate-700/40 p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="blue">Task {idx + 1}</Badge>
                              <select
                                value={q.type}
                                onChange={(e) =>
                                  setQuestions((prev) =>
                                    prev.map((item) =>
                                      item.id === q.id
                                        ? { ...item, type: e.target.value as GeneratedQuestion["type"] }
                                        : item,
                                    ),
                                  )
                                }
                                className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                              >
                                <option value="practical">Practical Task</option>
                                <option value="file_submission">File / Video Submission</option>
                                <option value="scenario">Scenario-Based</option>
                                <option value="short_answer">Short Answer</option>
                                <option value="mcq">Multiple Choice</option>
                              </select>
                            </div>
                            <label className="text-xs text-slate-500">
                              Points{" "}
                              <input
                                type="number"
                                min="1"
                                className="w-16 border p-1"
                                value={q.points}
                                onChange={(e) =>
                                  setQuestions((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? { ...item, points: Number(e.target.value) } : item,
                                    ),
                                  )
                                }
                              />
                            </label>
                          </div>
                          <Textarea
                            rows={2}
                            value={q.prompt}
                            onChange={(e) =>
                              setQuestions((prev) =>
                                prev.map((item) =>
                                  item.id === q.id ? { ...item, prompt: e.target.value } : item,
                                ),
                              )
                            }
                            className="text-xs"
                          />
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right: Two Publishing Options */}
              <div className="lg:col-span-4 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">4. Publish Assessment</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-900/60 p-1">
                      <button
                        type="button"
                        onClick={() => setPublishMode("community")}
                        className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                          publishMode === "community"
                            ? "bg-indigo-600 text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Option 1: Community
                      </button>
                      <button
                        type="button"
                        onClick={() => setPublishMode("freelancers")}
                        className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                          publishMode === "freelancers"
                            ? "bg-indigo-600 text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Option 2: Freelancers
                      </button>
                    </div>

                    {publishMode === "community" ? (
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase text-slate-400">Select Community</label>
                        <select
                          value={selectedCommunityId}
                          onChange={(e) => setSelectedCommunityId(e.target.value)}
                          className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100"
                        >
                          {communities.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                          {communities.length === 0 && <option value="">No communities yet</option>}
                        </select>
                        <p className="text-[11px] text-slate-400">
                          Eligible community members will be notified and can submit directly.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase text-slate-400">
                          Select Freelancers ({selectedFreelancerIds.length})
                        </label>
                        <div className="max-h-52 overflow-y-auto space-y-1.5 rounded-lg border border-slate-800 p-2">
                          {freelancers.map((f) => {
                            const checked = selectedFreelancerIds.includes(f.id);
                            return (
                              <label
                                key={f.id}
                                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-slate-800/60 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setSelectedFreelancerIds((prev) =>
                                      checked ? prev.filter((x) => x !== f.id) : [...prev, f.id],
                                    )
                                  }
                                />
                                <div className="min-w-0">
                                  <p className="font-medium text-slate-200 truncate">{f.name}</p>
                                  <p className="text-[10px] text-slate-400 truncate">{f.role}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <Button className="w-full" onClick={handlePublish} disabled={publishing}>
                      <Send className="h-3.5 w-3.5" />
                      {publishing
                        ? "Publishing..."
                        : publishMode === "community"
                          ? "Publish to Community"
                          : "Send Assessment Invitations"}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "review" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-12 p-5 grid sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto] gap-4 items-end">
                <label className="text-sm">
                  Search candidates {target && "(one assessment)"}
                  <Input
                    value={candidate}
                    onChange={(e) => setCandidate(e.target.value)}
                    placeholder="Name, assessment or skill"
                  />
                </label>
                <label className="text-sm">
                  Status
                  <select
                    className="mt-1 block w-full border h-10 px-3"
                    value={decision}
                    onChange={(e) => setDecision(e.target.value)}
                  >
                    <option value="all">All statuses</option>
                    <option value="pending">Pending review</option>
                    {Object.entries(STATUS_META).map(([value, m]) => (
                      <option key={value} value={value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  Submitted since
                  <Input type="date" value={since} onChange={(e) => setSince(e.target.value)} />
                </label>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDecision("all");
                    setTarget("");
                    setCandidate("");
                    setSince("");
                  }}
                >
                  Clear filters
                </Button>
              </Card>
              <div className="lg:col-span-12 grid grid-cols-2 xl:grid-cols-4 gap-3">
                {["all", "submitted", "under_review", "passed"].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDecision(key)}
                    aria-pressed={decision === key}
                    className="rounded-xl border border-stone-200 p-4 flex items-center gap-3 bg-white aria-pressed:ring-2 aria-pressed:ring-violet-500"
                  >
                    <span className="text-xl font-semibold text-violet-600">
                      {submissions.filter((s) => key === "all" || s.status === key).length}
                    </span>
                    <span className="text-sm capitalize">
                      {key === "all" ? "All candidates" : key.replaceAll("_", " ")}
                    </span>
                  </button>
                ))}
              </div>
              <div
                className={
                  activeSubmission
                    ? "lg:col-span-7 space-y-3"
                    : "lg:col-span-12 grid sm:grid-cols-2 xl:grid-cols-3 gap-4"
                }
              >
                {filtered.length === 0 && submissions.length > 0 ? (
                  <p>No matching submissions.</p>
                ) : submissions.length === 0 ? (
                  <EmptyState
                    title="No submissions yet"
                    description="Publish an assessment to a community or invite freelancers to review candidate work here."
                  />
                ) : (
                  filtered
                    .slice()
                    .sort(
                      (a, b) =>
                        Number(["passed", "not_passed"].includes(a.status)) -
                        Number(["passed", "not_passed"].includes(b.status)),
                    )
                    .map((s) => {
                      const meta = STATUS_META[s.status] ?? STATUS_META.submitted;
                      const isSelected = activeSubmission?.id === s.id;
                      return (
                        <Card
                          key={s.id}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              e.currentTarget.click();
                            }
                          }}
                          className={`cursor-pointer transition-all ${
                            isSelected ? "border-cyan-400/70 ring-1 ring-cyan-400/40" : ""
                          }`}
                          onClick={() => inspectSubmission(s)}
                        >
                          <CardContent
                            className={
                              activeSubmission
                                ? "p-4 flex flex-wrap items-center justify-between gap-3"
                                : "p-6 flex flex-col justify-between gap-6 h-full"
                            }
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-bold text-slate-900">{s.freelancerName}</h3>
                                <Badge variant={meta.variant}>{meta.label}</Badge>
                              </div>
                              <p className="text-xs text-slate-500">{s.assessmentTitle}</p>
                              {s.submittedAt && (
                                <p className="text-xs text-slate-500">
                                  {new Date(s.submittedAt).toLocaleString()}
                                </p>
                              )}
                              {s.score != null && (
                                <progress
                                  className="w-full h-2"
                                  aria-label="Candidate score"
                                  max={100}
                                  value={s.score}
                                />
                              )}
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {s.skillsEvaluated.map((sk) => (
                                  <Badge key={sk} variant="blue">
                                    {sk}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-3 border-t border-stone-200 pt-3">
                              <span className="text-xl font-bold text-emerald-500">
                                {s.score !== undefined ? `${s.score}%` : "—"}
                              </span>
                              {s.timeTakenMinutes && (
                                <span className="flex items-center gap-1 text-[11px] text-slate-400">
                                  <Clock className="h-3 w-3" /> {s.timeTakenMinutes} min
                                </span>
                              )}
                              <Button size="sm" variant="outline">
                                <Eye className="h-3.5 w-3.5" /> Inspect
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                )}
              </div>

              {/* Submission Inspector & Manual Review Panel */}
              <div className={activeSubmission ? "lg:col-span-5" : "hidden"}>
                {activeSubmission && (
                  <Button variant="outline" className="mb-3" onClick={() => setActiveSubmission(null)}>
                    All candidates
                  </Button>
                )}
                {!activeSubmission ? (
                  <Card>
                    <CardContent className="p-8 text-center text-xs text-slate-500">
                      Select any candidate score card on the left to inspect their submitted work, AI feedback, and
                      record a manual review decision.
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        {activeSubmission.freelancerName} — Submission Review
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-xs">
                      <div className="rounded-xl bg-slate-900/60 p-3 space-y-1">
                        <p className="font-semibold uppercase text-cyan-300 text-[11px]">Submitted Work</p>
                        <p className="text-slate-200 leading-relaxed">
                          {activeSubmission.submissionText || "Candidate has not submitted work yet."}
                        </p>
                      </div>

                      {activeSubmission.aiFeedback && (
                        <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 space-y-1">
                          <p className="font-semibold uppercase text-indigo-300 text-[11px]">
                            AI-Assisted Evaluation (Advisory)
                          </p>
                          <p className="text-slate-200 leading-relaxed">{activeSubmission.aiFeedback}</p>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="font-semibold uppercase text-slate-400 text-[11px]">
                            Manual Score (%)
                          </label>
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={manualScore}
                            onChange={(e) => setManualScore(Number(e.target.value))}
                            className="mt-1 h-9"
                          />
                        </div>
                        <div>
                          <label className="font-semibold uppercase text-slate-400 text-[11px]">
                            Final Decision
                          </label>
                          <select
                            value={decisionStatus}
                            onChange={(e) => setDecisionStatus(e.target.value as SubmissionStatus)}
                            className="mt-1 h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-slate-100"
                          >
                            <option value="under_review">Under Review</option>
                            <option value="passed">Passed</option>
                            <option value="not_passed">Not Passed</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="font-semibold uppercase text-slate-400 text-[11px]">
                          Reviewer Comments
                        </label>
                        <Textarea
                          rows={3}
                          value={reviewerNote}
                          onChange={(e) => setReviewerNote(e.target.value)}
                          placeholder="Add human review notes, strengths, or next steps..."
                          className="mt-1"
                        />
                      </div>

                      <Button className="w-full" onClick={handleSaveReviewDecision}>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Save Review Decision
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          {activeTab === "published" && (
            <div className="grid gap-4 md:grid-cols-2">
              {assessments.length === 0 ? (
                <EmptyState
                  title="No active assessments"
                  description="Use the Create & Publish tab to generate a practical assessment."
                />
              ) : (
                assessments.map((a) => (
                  <Card id={a.id} key={a.id}>
                    <CardContent className="p-5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900">{a.title}</h3>
                        <Badge variant="success">Published</Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        Difficulty: {a.difficulty || "intermediate"} • Passing Score:{" "}
                        {a.passingScore ?? a.passing_score ?? 75}%
                      </p>
                      <div className="pt-2 flex justify-end">
                        <Button size="sm" variant="outline" onClick={() => {
                            setTarget(a.id);
                            setActiveSubmission(null);
                            setDecision("all");
                            setCandidate("");
                            setSince("");
                            setActiveTab("review");
                          }}>
                          <Users className="h-3.5 w-3.5" /> Review Submissions
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
