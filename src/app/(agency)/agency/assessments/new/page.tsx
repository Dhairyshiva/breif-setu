"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

export default function CreateAssessmentPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [created, setCreated] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const genRes = await fetch("/api/ai/assessment/generate", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agencyRequirements: prompt,
          requiredSkills: [title || "General"],
          desiredSkillLevel: "intermediate",
          passingThreshold: 75,
          questionCount: 3,
          rubric: [{ criterion: title || "Core Skill", weight: 100, description: prompt }],
        }),
      });
      const genJson = await genRes.json();
      const questions = genJson?.data?.questions ?? [
        { id: "q1", type: "short_answer", prompt, points: 100 },
      ];

      const saveRes = await fetch("/api/assessments", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: prompt,
          skillTags: [title || "General"],
          difficulty: "intermediate",
          passingScore: 75,
          questions,
          isPublished: true,
        }),
      });
      const saveJson = await saveRes.json();
      const assessmentId = saveJson?.data?.id ?? "asm-1";
      setCreated(true);
      setTimeout(() => router.push(`/agency/assessments/${assessmentId}/results`), 600);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell role="agency" title="Create Skill Assessment" subtitle="Build role-specific evaluations for your community">
      <div className="max-w-2xl space-y-6">
        {created && <SuccessBanner message="Assessment published! Redirecting to results..." />}
        <Card>
          <CardHeader><CardTitle>Assessment Details</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Assessment Title</label>
                <Input
                  placeholder="e.g. Senior React & Design Systems"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Sample Question Prompt</label>
                <Textarea
                  placeholder="Describe an architectural scenario..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Generating & Publishing..." : "Publish Assessment"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
