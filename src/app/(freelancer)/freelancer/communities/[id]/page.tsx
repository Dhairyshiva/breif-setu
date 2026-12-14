"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Award } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Community } from "@/types";

export default function CommunityPage() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [joinedMsg, setJoinedMsg] = useState(false);

  useEffect(() => {
    api.getCommunities().then(setCommunities);
  }, []);

  if (communities.length === 0) {
    return (
      <AppShell role="freelancer" title="Agency Community">
        <LoadingState rows={2} />
      </AppShell>
    );
  }

  const community = communities[0];

  return (
    <AppShell
      role="freelancer"
      title={community.name}
      subtitle={`Hosted by ${community.agencyName}`}
      actions={
        <Button size="sm" onClick={() => setJoinedMsg(true)}>
          {community.joined ? "Joined" : "Join Community"}
        </Button>
      }
    >
      <div className="space-y-6">
        {joinedMsg && <SuccessBanner message="You're active in this community. Complete an assessment to unlock sprint invites." />}

        <Card>
          <CardContent className="p-6 space-y-4">
            <p className="text-sm text-slate-600">{community.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {community.memberCount} members</span>
              <span className="flex items-center gap-1"><Award className="h-3.5 w-3.5" /> {community.openAssessments} open assessments</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {community.tags.map((t) => (
                <Badge key={t} variant="blue">{t}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Open Skill Assessments</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Senior SaaS Frontend & Design Systems</h4>
              <p className="text-xs text-slate-500">15 min • Required for Northstar Q4 sprints</p>
            </div>
            <Link href="/freelancer/assessments/asm-1">
              <Button size="sm">Take Assessment</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
