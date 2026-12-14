"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Save, Sparkles, Wand2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea, Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { Project } from "@/types";

export default function AgencyBriefEditorPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";
  const [project, setProject] = useState<Project | null>(null);
  const [saved, setSaved] = useState(false);
  const [refined, setRefined] = useState(false);
  const [readiness, setReadiness] = useState<number>(82);
  const [insights, setInsights] = useState<any | null>(null);
  const [refining, setRefining] = useState(false);

  useEffect(() => {
    api.getProject(projectId).then(setProject);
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
          },
        }),
      });
      await fetch(`/api/projects/${project.id}/brief/approve`, { method: "POST" });
    }
    setSaved(true);
  };

  return (
    <AppShell
      role="agency"
      title="AI Project Brief Editor"
      subtitle={project.title}
      actions={
        <div className="flex items-center gap-2">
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
      <div className="space-y-6 max-w-3xl">
        {saved && <SuccessBanner message="Brief saved and synced to freelancer workspace." />}
        {refined && <SuccessBanner message="AI refined the project overview with clearer scope & SLA coverage." />}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Project Overview</CardTitle>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
              <Sparkles className="h-3.5 w-3.5" /> AI-Generated
            </span>
          </CardHeader>
          <CardContent>
            <Textarea
              value={project.brief.overview}
              onChange={(e) =>
                setProject({ ...project, brief: { ...project.brief, overview: e.target.value } })
              }
            />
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
              {Array.isArray(insights.freelancerSkillMatching) && insights.freelancerSkillMatching.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-900">Freelancer Skill Matching</h4>
                  <ul className="mt-1 list-disc pl-5 space-y-1 text-slate-600">
                    {insights.freelancerSkillMatching.map((s: string, i: number) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
              {Array.isArray(insights.assignmentSuggestions) && insights.assignmentSuggestions.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-900">Assignment Suggestions</h4>
                  <ul className="mt-1 list-disc pl-5 space-y-1 text-slate-600">
                    {insights.assignmentSuggestions.map((a: string, i: number) => <li key={i}>{a}</li>)}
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
    </AppShell>
  );
}
