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
  const [created, setCreated] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreated(true);
    setTimeout(() => router.push("/agency/assessments/asm-1/results"), 600);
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
                <Textarea placeholder="Describe an architectural scenario..." required />
              </div>
              <Button type="submit">Publish Assessment</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
