"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Assessment } from "@/types";

export default function AssessmentInterfacePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const assessmentId = params?.id || "asm-1";
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    api.getAssessment(assessmentId).then(setAssessment);
  }, [assessmentId]);

  const handleSubmit = async () => {
    if (assessment && assessment.id !== "asm-1") {
      const answerStrings: Record<string, string> = {};
      for (const q of assessment.questions) {
        const idx = answers[q.id];
        if (idx !== undefined && q.options[idx] !== undefined) {
          answerStrings[q.id] = q.options[idx];
        }
      }
      await fetch(`/api/assessments/${assessment.id}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: answerStrings }),
      }).catch(() => null);
    }
    router.push(`/freelancer/assessments/${assessment?.id || "asm-1"}/results`);
  };

  if (!assessment) {
    return (
      <AppShell role="freelancer" title="Skill Assessment">
        <LoadingState rows={3} />
      </AppShell>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const total = assessment.questions.length;

  return (
    <AppShell
      role="freelancer"
      title={assessment.title}
      subtitle={`${assessment.agencyName} • ${assessment.communityName}`}
      actions={
        <Badge variant="blue">
          <Clock className="h-3.5 w-3.5" /> {assessment.durationMinutes} min
        </Badge>
      }
    >
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Progress: {answeredCount} of {total} answered</span>
          <span>{Math.round((answeredCount / total) * 100)}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200">
          <div
            className="h-2 rounded-full bg-blue-600 transition-all"
            style={{ width: `${(answeredCount / total) * 100}%` }}
          />
        </div>

        {assessment.questions.map((q, idx) => (
          <Card key={q.id}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-slate-900">
                {idx + 1}. {q.prompt}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {q.options.map((opt, oIdx) => {
                const selected = answers[q.id] === oIdx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers({ ...answers, [q.id]: oIdx })}
                    className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      selected
                        ? "border-blue-600 bg-blue-50 text-blue-800 font-medium"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </CardContent>
          </Card>
        ))}

        <div className="flex justify-end">
          <Button onClick={handleSubmit}>
            Submit Assessment
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
