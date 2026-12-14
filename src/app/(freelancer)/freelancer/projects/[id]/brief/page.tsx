"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Sparkles, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import type { Project } from "@/types";

export default function FreelancerBriefViewerPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || "proj-1";
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    api.getProject(projectId).then(setProject);
  }, [projectId]);

  if (!project) {
    return (
      <AppShell role="freelancer" title="AI Project Brief">
        <LoadingState rows={3} />
      </AppShell>
    );
  }

  return (
    <AppShell
      role="freelancer"
      title="AI Project Brief"
      subtitle={project.title}
      actions={
        <Badge variant="blue">
          <Sparkles className="h-3 w-3" /> Structured Brief
        </Badge>
      }
    >
      <div className="space-y-6 max-w-3xl">
        {project.brief.missingFields.length > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium">Pending Agency Clarification</p>
              <p className="text-xs text-amber-700 mt-0.5">
                Missing fields to be provided by Agency: {project.brief.missingFields.join(", ")}
              </p>
            </div>
          </div>
        )}

        <Card>
          <CardHeader><CardTitle>Overview</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 leading-relaxed">
              {project.brief.overview || "No project overview has been published by the agency yet."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Objectives</CardTitle></CardHeader>
          <CardContent>
            {project.brief.objectives.length === 0 ? (
              <p className="text-sm text-slate-500">No objectives specified by the agency yet.</p>
            ) : (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
                {project.brief.objectives.map((o) => <li key={o}>{o}</li>)}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Deliverables &amp; Timeline</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {project.brief.deliverables.length === 0 ? (
              <p className="text-sm text-slate-500">Deliverables list pending agency input.</p>
            ) : (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
                {project.brief.deliverables.map((d) => <li key={d}>{d}</li>)}
              </ul>
            )}
            <p className="text-xs font-medium text-slate-500 pt-2">Timeline: {project.brief.timeline || "Not set"}</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
