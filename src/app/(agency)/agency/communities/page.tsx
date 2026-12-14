"use client";

import { useEffect, useState } from "react";
import { Plus, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { Community } from "@/types";

export default function AgencyCommunitiesPage() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [newName, setNewName] = useState("");
  const [created, setCreated] = useState(false);

  useEffect(() => {
    api.getCommunities().then(setCommunities);
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCommunities((prev) => [
      {
        id: `com-${Date.now()}`,
        name: newName,
        agencyName: "Northstar Digital",
        description: "New curated talent community.",
        memberCount: 1,
        openAssessments: 0,
        tags: ["New"],
      },
      ...prev,
    ]);
    setNewName("");
    setCreated(true);
  };

  return (
    <AppShell role="agency" title="Manage Communities" subtitle="Create and curate your agency talent guilds">
      <div className="space-y-6">
        {created && <SuccessBanner message="Community created and ready for freelancer invites." />}

        <form onSubmit={handleCreate} className="flex gap-2 max-w-lg">
          <Input
            placeholder="New community name (e.g. AI Design Engineers)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Button type="submit" size="md">
            <Plus className="h-4 w-4" /> Create
          </Button>
        </form>

        {communities.length === 0 ? (
          <LoadingState rows={2} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {communities.map((c) => (
              <Card key={c.id}>
                <CardHeader>
                  <CardTitle>{c.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-slate-600">{c.description}</p>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {c.memberCount} members</span>
                    <Badge variant="blue">{c.openAssessments} assessments</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
