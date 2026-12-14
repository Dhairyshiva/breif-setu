"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import type { AssessmentResult } from "@/types";

export default function AgencyAssessmentResultsPage() {
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAssessmentResults().then(setResults).finally(() => setLoading(false));
  }, []);

  return (
    <AppShell role="agency" title="Assessment Results" subtitle="Candidate scores and AI-assisted evaluation summaries">
      {loading ? (
        <LoadingState rows={3} />
      ) : (
        <div className="space-y-4">
          {results.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-slate-900">{r.candidateName}</h3>
                  <p className="text-xs text-slate-500">{r.assessmentTitle} • {r.completedAt}</p>
                  <p className="mt-2 text-sm text-slate-600">{r.feedback}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant="success">{r.score}%</Badge>
                  <Badge variant="blue">Top {100 - r.percentile}%</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
