"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckSquare, FileCode2, Send, Sparkles, UserCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { Project } from "@/types";

const PROGRESS_PHASES = [
  { label: "Discovery & Brief", pct: 100 },
  { label: "UI/UX Design", pct: 85 },
  { label: "Frontend Build", pct: 60 },
  { label: "QA & Handoff", pct: 20 },
];

const WORKING_FILES = [
  { name: "Onboarding-Flow-v2.fig", updated: "2h ago", owner: "Aarav Mehta" },
  { name: "AI-Project-Brief.md", updated: "Yesterday", owner: "Northstar Lead" },
  { name: "BriefEditor.tsx", updated: "3h ago", owner: "Aarav Mehta" },
];

export default function FreelancerProjectWorkspacePage() {
  const [project, setProject] = useState<Project | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { id: "1", sender: "Client / Agency", text: "Please prioritize the AI Brief Viewer today.", time: "10:15 AM" },
    { id: "2", sender: "Aarav Mehta", text: "On it! Updating the progress report after this sprint.", time: "10:22 AM" },
  ]);

  useEffect(() => {
    api.getProject("proj-1").then(setProject);
  }, []);

  if (!project) {
    return (
      <AppShell role="freelancer" title="Project Workspace">
        <LoadingState rows={3} />
      </AppShell>
    );
  }

  const sendProjectChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      { id: String(Date.now()), sender: "Aarav Mehta", text: chatInput, time: "Just now" },
    ]);
    setChatInput("");
  };

  return (
    <AppShell
      role="freelancer"
      title={`Working on: ${project.title}`}
      subtitle={`Client: ${project.agencyName} • Assigned Freelancer: Aarav Mehta`}
      actions={
        <Badge variant="blue">
          <UserCheck className="h-3 w-3" /> {project.progress}% Complete
        </Badge>
      }
    >
      <div className="space-y-6">
        {/* Progress Bar Graph & Report */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Progress Report &amp; Phase Breakdown</CardTitle>
              <span className="text-xs text-slate-500">Due {project.dueDate}</span>
            </CardHeader>
            <CardContent className="space-y-4">
              {PROGRESS_PHASES.map((phase) => (
                <div key={phase.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{phase.label}</span>
                    <span className="text-slate-900">{phase.pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-stone-900 to-teal-600"
                      style={{ width: `${phase.pct}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href={`/freelancer/projects/${project.id}/brief`}>
                  <Button size="sm">
                    <Sparkles className="h-3.5 w-3.5" /> Open AI Project Brief
                  </Button>
                </Link>
                <Link href={`/freelancer/projects/${project.id}/tasks`}>
                  <Button variant="outline" size="sm">
                    <CheckSquare className="h-3.5 w-3.5" /> Task Checklist
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Working Files */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCode2 className="h-4 w-4 text-indigo-600" /> Working Files
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {WORKING_FILES.map((file) => (
                <div key={file.name} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {file.owner} • {file.updated}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Project-Specific Chat */}
        <Card>
          <CardHeader>
            <CardTitle>Project Chat ({project.title})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2.5 max-h-56 overflow-y-auto rounded-lg bg-slate-50 p-4 border border-slate-200">
              {chatMessages.map((m) => (
                <div key={m.id} className="text-sm">
                  <span className="font-semibold text-slate-900">{m.sender}: </span>
                  <span className="text-slate-700">{m.text}</span>
                  <span className="ml-2 text-[11px] text-slate-400">{m.time}</span>
                </div>
              ))}
            </div>
            <form onSubmit={sendProjectChat} className="flex gap-2">
              <Input
                placeholder="Message about this project..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <Button type="submit" size="md">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
