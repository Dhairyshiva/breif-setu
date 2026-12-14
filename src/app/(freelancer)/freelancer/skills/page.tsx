"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { FreelancerProfile } from "@/types";

export default function FreelancerSkillsPage() {
  const [profile, setProfile] = useState<FreelancerProfile | null>(null);

  useEffect(() => {
    api.getFreelancerProfile().then(setProfile);
  }, []);

  if (!profile) {
    return (
      <AppShell role="freelancer" title="Skills & Portfolio">
        <LoadingState rows={3} />
      </AppShell>
    );
  }

  return (
    <AppShell
      role="freelancer"
      title="Skills & Portfolio"
      subtitle="Verified skills from agency assessments and shipped case studies"
      actions={
        <Button size="sm" variant="outline">
          <Plus className="h-3.5 w-3.5" /> Add Case Study
        </Button>
      }
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Verified Skills</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            {profile.skills.map((s) => (
              <div
                key={s.name}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <span className="text-sm font-medium text-slate-900">{s.name}</span>
                <Badge variant={s.verified ? "success" : "default"}>
                  {s.verified && <CheckCircle2 className="h-3 w-3" />}
                  {s.level}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {profile.portfolio.map((item) => (
            <Card key={item.id}>
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <Badge variant="blue" className="mb-2">{item.tag}</Badge>
                  <CardTitle>{item.title}</CardTitle>
                </div>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">{item.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
