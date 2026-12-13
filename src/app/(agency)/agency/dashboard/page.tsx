"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Award, FolderKanban, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { MetricCard } from "@/components/shared/MetricCard";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { MissingInfoNotification, Project } from "@/types";

export default function AgencyDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [alerts, setAlerts] = useState<MissingInfoNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getProjects(), api.getMissingInfoNotifications()])
      .then(([p, n]) => {
        setProjects(p);
        setAlerts(n);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      role="agency"
      title="Agency Dashboard"
      subtitle="Northstar Digital • Operations & Talent Pipeline"
      actions={
        <Link href="/agency/projects/new">
          <Button size="sm">Create Project</Button>
        </Link>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Active Projects" value={projects.length} hint="On track for Q4" icon={FolderKanban} />
            <MetricCard label="Community Members" value={128} hint="24 vetted this month" icon={Users} />
            <MetricCard label="Assessment Submissions" value={18} hint="2 awaiting review" icon={Award} />
            <MetricCard label="Missing Info Alerts" value={alerts.filter((a) => !a.resolved).length} hint="Action needed" icon={AlertTriangle} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Missing Information Alerts</CardTitle>
                <Link href="/agency/notifications" className="text-xs font-medium text-blue-600 hover:underline">
                  View all →
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {alerts.map((a) => (
                  <div key={a.id} className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-900">{a.field}</span>
                      <Badge variant="warning">{a.severity}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{a.message}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>AI Project Briefs</CardTitle>
                <Link href="/agency/projects/proj-1/brief" className="text-xs font-medium text-blue-600 hover:underline">
                  Edit brief →
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {projects.map((p) => (
                  <div key={p.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-slate-900">{p.title}</h4>
                      <Badge variant="blue">{p.progress}%</Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{p.brief.overview}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
