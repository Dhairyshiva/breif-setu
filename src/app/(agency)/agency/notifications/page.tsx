"use client";
import { ActivityFeed } from "@/components/shared/ActivityFeed";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Edit3, RefreshCw, Save } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import type { MissingInfoRecord } from "@/lib/workflow/models";

const TIER_ORDER: Array<{
  tier: MissingInfoRecord["tier"];
  title: string;
  badge: "warning" | "blue" | "default";
}> = [
  { tier: "mandatory", title: "1. Mandatory Missing Information", badge: "warning" },
  { tier: "recommended", title: "2. Recommended Additional Information", badge: "blue" },
  { tier: "optional", title: "3. Optional Information", badge: "default" },
];

export default function AgencyNotificationsPage() {
  const [alerts, setAlerts] = useState<MissingInfoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (getDemoRole()) {
        setAlerts(loadDemoState().missingInfo);
        setLoading(false);
        return;
      }
      const res = await fetch("/api/missing-info", { credentials: "include", cache: "no-store" });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Failed to load missing information alerts.");
      }
      const json = await res.json();
      setAlerts(json?.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load missing information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const handleSaveOrResolve = async (item: MissingInfoRecord, value?: string, markResolved = true) => {
    setSavingId(item.id);
    setError(null);
    setNotice(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        ds.missingInfo = ds.missingInfo.map((m) =>
          m.id === item.id
            ? { ...m, status: markResolved ? "resolved" : m.status, currentValue: value ?? m.currentValue }
            : m,
        );
        saveDemoState(ds);
        setAlerts(ds.missingInfo);
        setEditingId(null);
        setEditValue("");
        setNotice(`Saved "${item.field}" in Demo Mode.`);
        return;
      }

      const res = await fetch("/api/missing-info", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: item.projectId,
          field: item.field,
          value,
          markResolved,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Backend failed to save changes.");
      }
      setEditingId(null);
      setEditValue("");
      setNotice(`Saved "${item.field}" to database and updated alert status.`);
      await loadAlerts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AppShell
      role="agency"
      title="Notifications"
      subtitle="AI-detected gaps separated into Mandatory, Recommended, and Optional requirements"
      actions={
        <Button size="sm" variant="outline" onClick={loadAlerts} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      }
    >
      {error && <ErrorState message={error} onRetry={loadAlerts} />}
      {notice && <SuccessBanner message={notice} />}

      <ActivityFeed />
      {loading ? (
        <LoadingState rows={3} />
      ) : alerts.length === 0 ? (
        <EmptyState
          title="All clear"
          description="No missing information detected across your projects or assignments."
        />
      ) : (
        <div className="space-y-6 max-w-4xl">
          {TIER_ORDER.map(({ tier, title, badge }) => {
            const group = alerts.filter((a) => a.tier === tier);
            if (group.length === 0) return null;
            return (
              <Card key={tier}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">{title}</CardTitle>
                  <Badge variant={badge}>{group.filter((g) => g.status === "open").length} Open</Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  {group.map((a) => (
                    <div key={a.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          {a.status === "resolved" ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-semibold text-slate-900">{a.field}</h4>
                              <Badge variant={a.status === "resolved" ? "success" : badge}>
                                {a.status === "resolved" ? "Resolved" : "Open"}
                              </Badge>
                              <Badge variant="default">Owner: {a.owner}</Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Project: {a.projectTitle}
                              {a.assignmentTitle ? ` • Assignment: ${a.assignmentTitle}` : ""} • Identified{" "}
                              {a.identifiedAt}
                            </p>
                            <p className="text-sm text-slate-600 mt-1">{a.whyRequired}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}
                          >
                            View Details
                          </Button>
                          {a.status !== "resolved" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingId(editingId === a.id ? null : a.id);
                                  setEditValue(a.currentValue ?? "");
                                }}
                              >
                                <Edit3 className="h-3.5 w-3.5" /> Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={savingId === a.id}
                                onClick={() => handleSaveOrResolve(a, undefined, true)}
                              >
                                Mark Resolved
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      {expandedId === a.id && (
                        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
                          <span>
                            Completion Status: <strong>{a.status}</strong> • Tier: <strong>{a.tier}</strong>
                          </span>
                          <Link
                            href={`/agency/projects/${a.projectId}/brief`}
                            className="font-medium text-blue-600 hover:underline"
                          >
                            Open Project Brief →
                          </Link>
                        </div>
                      )}

                      {editingId === a.id && (
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                          <Input
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            placeholder={`Enter confirmed value for ${a.field}...`}
                            className="flex-1"
                          />
                          <Button
                            size="sm"
                            disabled={savingId === a.id || !editValue.trim()}
                            onClick={() => handleSaveOrResolve(a, editValue, true)}
                          >
                            <Save className="h-3.5 w-3.5" />
                            {savingId === a.id ? "Saving..." : "Save Changes"}
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
