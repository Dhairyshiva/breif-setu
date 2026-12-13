"use client";

import { useEffect, useState } from "react";
import { Sparkles, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import type { Project } from "@/types";

export default function FreelancerBriefViewerPage() {
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    api.getProject("proj-1").then(setProject);
  }, []);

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
          <Sparkles className="h-3 w-3" /> AI-Structured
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
                Missing: {project.brief.missingFields.join(", ")}
              </p>
            </div>
          </div>
        )}

        <Card className="border-indigo-200 bg-indigo-50/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-indigo-900">
              <Sparkles className="h-4 w-4 text-indigo-600" /> AI Key Takeaways (TL;DR)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-indigo-900/80 space-y-1">
            <p>• <strong>Goal:</strong> Self-serve enterprise onboarding portal with AI brief generation.</p>
            <p>• <strong>Sprint:</strong> 3 weeks ({project.brief.timeline}).</p>
            <p>• <strong>Action:</strong> Review deliverables &amp; flag any missing staging URLs early.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Overview</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-slate-600 leading-relaxed">{project.brief.overview}</p></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Objectives</CardTitle></CardHeader>
          <CardContent>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
              {project.brief.objectives.map((o) => <li key={o}>{o}</li>)}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Deliverables & Timeline</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
              {project.brief.deliverables.map((d) => <li key={d}>{d}</li>)}
            </ul>
            <p className="text-xs font-medium text-slate-500 pt-2">Timeline: {project.brief.timeline}</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
