"use client";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";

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
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (getDemoRole()) {
      const state = loadDemoState(),
        item = state.assessments.find((t) => t.id === assessmentId);
      if (!item) {
        setError("Assessment unavailable.");
        return;
      }
      setAssessment({
        id: item.id,
        title: item.title,
        durationMinutes: item.timeLimitMinutes,
        agencyName: state.agencyProfile.name,
        communityName: "Demo workspace",
        difficulty: item.difficulty === "advanced" ? "Advanced" : "Intermediate",
        skills: [],
        questions: item.questions.map((q) => ({ ...q, options: q.options ?? [] })),
      });
      return;
    }
    api
      .getAssessment(assessmentId)
      .then(setAssessment)
      .catch(() => setError("Unable to load assessment."));
  }, [assessmentId]);

  const handleSubmit = async () => {
    if (assessment && getDemoRole()) {
      const state = loadDemoState();
      (state.assessmentSubmissions ??= []).unshift({
        id: crypto.randomUUID(),
        assessmentId: assessment.id,
        assessmentTitle: assessment.title,
        freelancerName: state.freelancerProfile.name,
        freelancerEmail: "",
        skillsEvaluated: assessment.skills,
        status: "submitted",
        submittedAt: new Date().toISOString(),
        submissionText: Object.values(answers).join("\n"),
      });
      saveDemoState(state);
    } else if (assessment) {
      setBusy(true);
      const response = await fetch(`/api/assessments/${assessment.id}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      }).catch(() => null);
      if (!response?.ok) {
        setBusy(false);
        setError("Submission failed. Your answers are still here. Please retry.");
        return;
      }
    }
    router.push(`/freelancer/assessments/${assessment?.id || "asm-1"}/results`);
  };

  if (!assessment) {
    return (
      <AppShell role="freelancer" title="Skill Assessment">
        {error || <LoadingState rows={3} />}
      </AppShell>
    );
  }

  const answeredCount = Object.values(answers).filter((v) => v.trim()).length;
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
          <span>
            Progress: {answeredCount} of {total} answered
          </span>
          <span>{Math.round((answeredCount / Math.max(total, 1)) * 100)}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200">
          <div
            className="h-2 rounded-full bg-blue-600 transition-all"
            style={{ width: `${(answeredCount / Math.max(total, 1)) * 100}%` }}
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
              {!q.options.length && (
                <textarea
                  aria-label={q.prompt}
                  className="w-full border p-4"
                  rows={5}
                  placeholder="Write your answer or share a work link"
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                />
              )}
              {q.options.map((opt, oIdx) => {
                const selected = answers[q.id] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers({ ...answers, [q.id]: opt })}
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
          {error && <p role="alert">{error}</p>}
          <Button disabled={busy || !total || answeredCount !== total} onClick={handleSubmit}>
            Submit Assessment
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
