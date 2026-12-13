"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

export default function CreateProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const pRes = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, status: "open" }),
      });
      const pJson = await pRes.json();
      const projectId = pJson?.data?.id;
      if (projectId) {
        await fetch("/api/ai/brief/structure", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId, rawInstructions: notes }),
        });
        router.push(`/agency/projects/${projectId}/brief`);
        return;
      }
      router.push("/agency/projects/proj-1/brief");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell role="agency" title="Create Project" subtitle="Generate an AI-structured project brief from client notes">
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>Project Kickoff</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Project Title</label>
              <Input
                placeholder="e.g. AI Client Onboarding Portal"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Raw Client Notes</label>
              <Textarea
                placeholder="Paste meeting notes, scope ideas, or deliverables..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={loading}>
              <Sparkles className="h-4 w-4" /> {loading ? "Generating..." : "Generate AI Project Brief"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
