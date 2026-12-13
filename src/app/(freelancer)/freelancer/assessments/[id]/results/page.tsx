"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { AssessmentResult } from "@/types";

export default function FreelancerAssessmentResultsPage() {
  const [results, setResults] = useState<AssessmentResult[]>([]);

  useEffect(() => {
    api.getAssessmentResults().then(setResults);
  }, []);

  if (results.length === 0) {
    return (
      <AppShell role="freelancer" title="Assessment Results">
        <LoadingState rows={2} />
      </AppShell>
    );
  }

  const res = results[0];

  return (
    <AppShell
      role="freelancer"
      title="Assessment Results"
      subtitle={res.assessmentTitle}
      actions={
        <Link href="/freelancer/projects/proj-1">
          <Button size="sm">Open Project Workspace</Button>
        </Link>
      }
    >
      <div className="max-w-2xl space-y-6">
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <Badge variant="success" className="mb-2">
                <CheckCircle2 className="h-3 w-3" /> Passed • Top {100 - res.percentile}%
              </Badge>
              <h2 className="text-3xl font-semibold text-slate-900">{res.score}%</h2>
              <p className="mt-1 text-xs text-slate-500">Completed on {res.completedAt}</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Award className="h-7 w-7" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reviewer & AI Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 leading-relaxed">{res.feedback}</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
