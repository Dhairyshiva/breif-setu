"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Briefcase,
  Building2,
  ClipboardCheck,
  FileText,
  Send,
  UserCheck,
  Users,
} from "lucide-react";
import { DashboardShell, type NavTab } from "./DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface FreelancerUser {
  id: string;
  email: string;
  fullName: string;
}

export function FreelancerDashboardClient({ user }: { user: FreelancerUser }) {
  const [activeTab, setActiveTab] = useState("projects");
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [tasks, setTasks] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");

  const [assessments, setAssessments] = useState<any[]>([]);
  const [activeAssessment, setActiveAssessment] = useState<any | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evalReport, setEvalReport] = useState<any | null>(null);

  const [communities, setCommunities] = useState<any[]>([]);
  const [agencies, setAgencies] = useState<any[]>([]);
  const [selectedCommId, setSelectedCommId] = useState("");
  const [commMessages, setCommMessages] = useState<any[]>([]);
  const [newCommMessage, setNewCommMessage] = useState("");

  const [profile, setProfile] = useState<any>({
    headline: "",
    bio: "",
    skills: [],
    hourly_rate: "",
    experience_years: 0,
    portfolio_url: "",
    availability_status: "available",
  });
  const [skillsInput, setSkillsInput] = useState("");

  function notify(type: "ok" | "err", text: string) {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  }

  const loadAll = useCallback(async () => {
    const [pRes, aRes, cRes, agRes, meRes] = await Promise.all([
      fetch("/api/projects"),
      fetch("/api/assessments"),
      fetch("/api/communities"),
      fetch("/api/agencies"),
      fetch("/api/auth/me"),
    ]);
    const [pJson, aJson, cJson, agJson, meJson] = await Promise.all([
      pRes.json(),
      aRes.json(),
      cRes.json(),
      agRes.json(),
      meRes.json(),
    ]);

    const pList = pJson.data ?? [];
    setProjects(pList);
    if (pList.length > 0 && !selectedProjectId) setSelectedProjectId(pList[0].id);
    setAssessments(aJson.data ?? []);
    const cList = cJson.data ?? [];
    setCommunities(cList);
    if (cList.length > 0 && !selectedCommId) setSelectedCommId(cList[0].id);
    setAgencies(agJson.data ?? []);

    if (meJson.data?.profile) {
      setProfile(meJson.data.profile);
      setSkillsInput((meJson.data.profile.skills ?? []).join(", "));
    }
  }, [selectedProjectId, selectedCommId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!selectedProjectId) return;
    Promise.all([
      fetch(`/api/projects/${selectedProjectId}/tasks`).then((r) => r.json()),
      fetch(`/api/projects/${selectedProjectId}/messages`).then((r) => r.json()),
    ]).then(([tJson, mJson]) => {
      setTasks(tJson.data ?? []);
      setMessages(mJson.data ?? []);
    });
  }, [selectedProjectId]);

  useEffect(() => {
    if (!selectedCommId) return;
    fetch(`/api/communities/${selectedCommId}/messages`)
      .then((r) => r.json())
      .then((m) => setCommMessages(m.data ?? []));
  }, [selectedCommId]);

  async function handleTaskStatus(taskId: string, status: string) {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return notify("err", "Unable to update task.");
    const tJson = await fetch(`/api/projects/${selectedProjectId}/tasks`).then((r) => r.json());
    setTasks(tJson.data ?? []);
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
    const mJson = await fetch(`/api/projects/${selectedProjectId}/messages`).then((r) => r.json());
    setMessages(mJson.data ?? []);
  }

  async function handleSubmitAssessment(e: React.FormEvent) {
    e.preventDefault();
    if (!activeAssessment) return;

    const subRes = await fetch(`/api/assessments/${activeAssessment.id}/submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    });
    const subJson = await subRes.json();
    if (!subRes.ok) {
      return notify("err", subJson?.error?.message ?? "Submission failed.");
    }

    const evalRes = await fetch("/api/ai/assessment/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assessmentId: activeAssessment.id,
        submissionId: subJson.data.submission.id,
        questions: activeAssessment.questions ?? [],
        passingThreshold: activeAssessment.passing_score ?? 75,
        answers,
        disputed: false,
      }),
    });
    const evalJson = await evalRes.json();
    setEvalReport(evalJson.data ?? subJson.data.result);
    notify("ok", "Assessment submitted and evaluated!");
  }

  async function handleJoinCommunity(communityId: string) {
    const res = await fetch(`/api/communities/${communityId}/join`, { method: "POST" });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Could not join community.");
    setSelectedCommId(communityId);
    notify("ok", "Joined community!");
  }

  async function handleSendCommMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCommId || !newCommMessage.trim()) return;
    const res = await fetch(`/api/communities/${selectedCommId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newCommMessage }),
    });
    if (!res.ok) return notify("err", "Join this community before posting.");
    setNewCommMessage("");
    const m = await fetch(`/api/communities/${selectedCommId}/messages`).then((r) => r.json());
    setCommMessages(m.data ?? []);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const skills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/freelancers/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        headline: profile.headline,
        bio: profile.bio,
        skills,
        hourlyRate: profile.hourly_rate ? Number(profile.hourly_rate) : null,
        experienceYears: Number(profile.experience_years ?? 0),
        portfolioUrl: profile.portfolio_url || null,
        availabilityStatus: profile.availability_status,
      }),
    });
    const json = await res.json();
    if (!res.ok) return notify("err", json?.error?.message ?? "Failed to update profile.");
    notify("ok", "Freelancer profile updated!");
    loadAll();
  }

  const selectedProject = projects.find((p) => p.id === selectedProjectId);
  const completedFields = [
    profile.headline,
    profile.bio,
    skillsInput,
    profile.portfolio_url,
    profile.hourly_rate,
  ].filter(Boolean).length;
  const profileCompletion = Math.round((completedFields / 5) * 100);

  const tabs: NavTab[] = [
    { id: "projects", label: "Projects & Briefs", icon: <Briefcase className="h-4 w-4" /> },
    { id: "assessments", label: "Skill Assessments", icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: "communities", label: "Communities", icon: <Users className="h-4 w-4" /> },
    { id: "agencies", label: "Discover Agencies", icon: <Building2 className="h-4 w-4" /> },
    { id: "profile", label: "My Profile", icon: <UserCheck className="h-4 w-4" /> },
  ];

  return (
    <DashboardShell
      role="freelancer"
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

      {/* PROJECTS & BRIEFS TAB */}
      {activeTab === "projects" && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Projects & Structured Briefs"
              description="Review approved briefs, update task progress, and message the agency."
              action={
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                >
                  <option value="">Select project...</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.status})
                    </option>
                  ))}
                </select>
              }
            />
            <CardContent>
              {!selectedProject ? (
                <p className="text-sm text-slate-500">
                  No assigned or open projects available yet.
                </p>
              ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Project Brief
                      </h4>
                      <Badge
                        tone={
                          selectedProject.project_briefs?.approved_by_agency
                            ? "success"
                            : "warning"
                        }
                      >
                        {selectedProject.project_briefs?.approved_by_agency
                          ? "Approved Brief"
                          : "Draft / Pending"}
                      </Badge>
                    </div>
                    {selectedProject.project_briefs?.structured_data ? (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-2 max-h-72 overflow-y-auto">
                        {Object.entries(selectedProject.project_briefs.structured_data).map(
                          ([k, v]: [string, any]) => {
                            if (!v || typeof v !== "object" || !("value" in v)) return null;
                            return (
                              <div key={k}>
                                <span className="font-semibold text-slate-800">{k}:</span>{" "}
                                <span className="text-slate-600">
                                  {Array.isArray(v.value)
                                    ? v.value.join(", ")
                                    : typeof v.value === "object" && v.value !== null
                                    ? JSON.stringify(v.value)
                                    : String(v.value ?? "Pending")}
                                </span>
                              </div>
                            );
                          }
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        The agency has not published a structured brief yet.
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold text-slate-900">Your Tasks ({tasks.length})</h4>
                    <div className="space-y-2">
                      {tasks.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm"
                        >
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

                    <div className="pt-2 border-t border-slate-200 space-y-2">
                      <h5 className="text-xs font-semibold uppercase text-slate-500">
                        Project Messages
                      </h5>
                      <div className="h-36 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm">
                        {messages.map((m) => (
                          <div key={m.id}>
                            <span className="font-semibold">{m.users?.full_name || "User"}:</span>{" "}
                            {m.content}
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleSendProjectMessage} className="flex gap-2">
                        <input
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Message agency..."
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        />
                        <Button type="submit" size="sm">
                          <Send className="h-3.5 w-3.5" />
                        </Button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ASSESSMENTS TAB */}
      {activeTab === "assessments" && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Available Skill Assessments"
              description="Preview requirements and passing threshold before you begin."
            />
            <CardContent className="space-y-3">
              {assessments.length === 0 ? (
                <p className="text-sm text-slate-500">No published assessments yet.</p>
              ) : (
                assessments.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <h4 className="font-semibold text-slate-900">{a.title}</h4>
                      <p className="text-xs text-slate-500">
                        {(a.skill_tags ?? []).join(", ")} • Difficulty: {a.difficulty} • Passing:{" "}
                        {a.passing_score}%
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        setActiveAssessment(a);
                        setAnswers({});
                        setEvalReport(null);
                      }}
                    >
                      Take Assessment
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {activeAssessment && (
            <Card>
              <CardHeader
                title={activeAssessment.title}
                description={activeAssessment.description}
              />
              <CardContent>
                <form onSubmit={handleSubmitAssessment} className="space-y-5">
                  {(activeAssessment.questions ?? []).map((q: any, idx: number) => (
                    <div key={q.id} className="space-y-2 rounded-lg border border-slate-200 p-4">
                      <p className="text-sm font-semibold text-slate-900">
                        Q{idx + 1}. {q.prompt}
                      </p>
                      {Array.isArray(q.options) && q.options.length > 0 ? (
                        <div className="space-y-1.5">
                          {q.options.map((opt: string) => (
                            <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
                              <input
                                type="radio"
                                name={q.id}
                                value={opt}
                                checked={answers[q.id] === opt}
                                onChange={(e) =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                                }
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      ) : (
                        <textarea
                          rows={3}
                          value={answers[q.id] ?? ""}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Write your practical solution..."
                          className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                        />
                      )}
                    </div>
                  ))}
                  <Button type="submit">Submit Assessment</Button>
                </form>

                {evalReport && (
                  <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900">
                        Score: {evalReport.percentage ?? evalReport.score}%
                      </h4>
                      <Badge tone={evalReport.passed ? "success" : "danger"}>
                        {evalReport.passed ? "Passed" : "Below Threshold"}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-700">{evalReport.subjectiveFeedback}</p>
                    {evalReport.disclaimer && (
                      <p className="text-xs text-slate-500 italic">{evalReport.disclaimer}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* COMMUNITIES TAB */}
      {activeTab === "communities" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader title="Browse Communities" />
            <CardContent className="space-y-3">
              {communities.map((c) => (
                <div key={c.id} className="rounded-lg border border-slate-200 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{c.name}</span>
                    <Badge>{c.category}</Badge>
                  </div>
                  <p className="text-xs text-slate-600">{c.description}</p>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleJoinCommunity(c.id)}>
                      Join
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setSelectedCommId(c.id)}>
                      Open Chat
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader title="Community Discussion" />
            <CardContent className="space-y-4">
              <div className="h-64 space-y-2 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
                {commMessages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-white p-2.5 text-sm border border-slate-100">
                    <span className="font-semibold">{m.users?.full_name || "Member"}:</span>{" "}
                    {m.content}
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendCommMessage} className="flex gap-2">
                <input
                  value={newCommMessage}
                  onChange={(e) => setNewCommMessage(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <Button type="submit"><Send className="h-4 w-4" /></Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* DISCOVER AGENCIES TAB */}
      {activeTab === "agencies" && (
        <Card>
          <CardHeader title={`Verified Agencies (${agencies.length})`} />
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {agencies.map((ag) => (
              <div key={ag.user_id} className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                <h4 className="font-semibold text-slate-900">{ag.company_name || ag.users?.full_name}</h4>
                <p className="text-xs font-medium text-indigo-700">{ag.tagline || ag.industry || "Agency"}</p>
                <p className="text-sm text-slate-600">{ag.description || "No description provided yet."}</p>
                <p className="text-xs text-slate-400">{ag.location || "Remote"}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* PROFILE TAB */}
      {activeTab === "profile" && (
        <Card>
          <CardHeader
            title="Freelancer Profile"
            description={`Profile Completion: ${profileCompletion}%`}
          />
          <CardContent>
            <form onSubmit={handleSaveProfile} className="grid gap-4 sm:grid-cols-2">
              <input
                value={profile.headline ?? ""}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                placeholder="Professional headline"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="Skills (comma-separated)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={profile.hourly_rate ?? ""}
                onChange={(e) => setProfile({ ...profile, hourly_rate: e.target.value })}
                placeholder="Hourly rate (USD)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={profile.portfolio_url ?? ""}
                onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
                placeholder="Portfolio URL (https://...)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={profile.availability_status ?? "available"}
                onChange={(e) => setProfile({ ...profile, availability_status: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="unavailable">Unavailable</option>
              </select>
              <textarea
                rows={3}
                value={profile.bio ?? ""}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                placeholder="Bio and experience summary"
                className="sm:col-span-2 rounded-lg border border-slate-300 p-3 text-sm"
              />
              <div>
                <Button type="submit">Save Profile</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
