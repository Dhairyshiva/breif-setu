"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState, EmptyState } from "@/components/shared/StatusState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { MissingInfoNotification } from "@/types";

export default function AgencyNotificationsPage() {
  const [alerts, setAlerts] = useState<MissingInfoNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMissingInfoNotifications().then(setAlerts).finally(() => setLoading(false));
  }, []);

  const resolve = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
  };

  return (
    <AppShell role="agency" title="Missing Information Notifications" subtitle="AI-detected gaps in active project briefs">
      {loading ? (
        <LoadingState rows={3} />
      ) : alerts.length === 0 ? (
        <EmptyState title="All clear" description="No missing information detected across your projects." />
      ) : (
        <div className="space-y-4 max-w-3xl">
          {alerts.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  {a.resolved ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-900">{a.field}</h4>
                      <Badge variant={a.resolved ? "success" : "warning"}>
                        {a.resolved ? "Resolved" : a.severity}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{a.projectTitle}</p>
                    <p className="text-sm text-slate-600 mt-1">{a.message}</p>
                  </div>
                </div>
                {!a.resolved && (
                  <Button size="sm" variant="outline" onClick={() => resolve(a.id)}>
                    Mark Resolved
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
