"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

export default function AgencyProfilePage() {
  const [name, setName] = useState("Northstar Digital");
  const [tagline, setTagline] = useState("AI-first product studio for fintech & SaaS");
  const [description, setDescription] = useState(
    "We partner with Series A–C teams to ship production web apps, design systems, and AI copilots."
  );
  const [saved, setSaved] = useState(false);

  return (
    <AppShell
      role="agency"
      title="Agency Profile"
      subtitle="Public studio profile visible to freelancers"
      actions={<Button size="sm" onClick={() => setSaved(true)}>Save Profile</Button>}
    >
      <div className="space-y-6 max-w-3xl">
        {saved && <SuccessBanner message="Agency profile updated." />}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              {name} <Badge variant="success"><CheckCircle2 className="h-3 w-3" /> Verified</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Agency Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Tagline</label>
              <Input value={tagline} onChange={(e) => setTagline(e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Description</label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
