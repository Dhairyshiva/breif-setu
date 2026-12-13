"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Award, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { AssessmentResult } from "@/types";

export default function FreelancerAssessmentResultsPage() {
  const params = useParams<{ id: string }>();
  const assessmentId = params?.id || "asm-1";
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (assessmentId !== "asm-1") {
        const res = await fetch(`/api/assessments/${assessmentId}/results`, {
          credentials: "include",
          cache: "no-store",
        }).catch(() => null);
        if (res && res.ok) {
          const json = await res.json();
          const rows = json?.data ?? [];
          if (active && rows.length > 0) {
            setResults(
              rows.map((r: any) => ({
                id: r.id,
                assessmentId: r.assessment_id,
                assessmentTitle: "Skill Assessment",
                candidateName: "You",
                score: Number(r.score),
                percentile: Number(r.score),
                status: r.passed ? "passed" : "review",
                feedback: r.feedback?.summary || "Evaluated against rubric.",
                completedAt: (r.evaluated_at || "").slice(0, 10),
              }))
            );
            setLoading(false);
            return;
          }
        }
      }
      const fallback = await api.getAssessmentResults();
      if (active) {
        setResults(fallback);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [assessmentId]);

  if (loading || results.length === 0) {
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
              <Badge variant={res.status === "passed" ? "success" : "warning"} className="mb-2">
                <CheckCircle2 className="h-3 w-3" /> {res.status === "passed" ? "Passed" : "Under Review"} • Score {res.score}%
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
            <CardTitle>Reviewer &amp; AI Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 leading-relaxed">{res.feedback}</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
