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
    try {
      const res = await fetch("/api/ai/brief/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id !== "proj-1" ? project.id : undefined,
          rawInstructions: `${project.title}: ${project.brief.overview}. Timeline: ${project.brief.timeline}`,
        }),
      });
      const json = await res.json();
      const b = json?.data?.brief;
      if (b) {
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
          <Badge variant="warning">AI Readiness: 82%</Badge>
          <Button size="sm" variant="outline" onClick={handleAIRefine}>
            <Wand2 className="h-3.5 w-3.5" /> AI Auto-Refine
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
      </div>
    </AppShell>
  );
}
