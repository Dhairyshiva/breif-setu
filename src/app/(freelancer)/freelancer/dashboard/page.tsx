"use client";
import { ActivityFeed } from "@/components/shared/ActivityFeed";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  CheckCircle2,
  CheckSquare,
  FolderKanban,
  MessageSquare,
  ArrowRight,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { MetricCard } from "@/components/shared/MetricCard";
import { LoadingState, ErrorState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import type { PlatformNotification } from "@/lib/workflow/models";
import type { Project, FreelancerProfile } from "@/types";

export default function FreelancerDashboard() {
  const [profile, setProfile] = useState<FreelancerProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [p, projs] = await Promise.all([api.getFreelancerProfile(), api.getProjects()]);
      setProfile(p);
      setProjects(projs);

      if (getDemoRole()) {
        setNotifications(loadDemoState().notifications);
      } else {
        const nRes = await fetch("/api/notifications", { credentials: "include", cache: "no-store" });
        if (nRes.ok) {
          const nJson = await nRes.json();
          setNotifications(nJson?.data?.notifications ?? []);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const handleRespond = async (notif: PlatformNotification, decision: "accept" | "reject") => {
    if (respondingId) return;
    setRespondingId(notif.id);
    setError(null);
    setNotice(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        ds.notifications = ds.notifications.map((n) =>
          n.id === notif.id
            ? {
                ...n,
                requiresResponse: false,
                responseStatus: decision === "accept" ? "accepted" : "rejected",
                rejectionReason: decision === "reject" ? rejectReason : undefined,
                read: true,
              }
            : n,
        );
        if (notif.assignmentId) {
          ds.assignments = ds.assignments.map((a) =>
            a.id === notif.assignmentId
              ? { ...a, lifecycleStatus: decision === "accept" ? "accepted" : "draft" }
              : a,
          );
        }
        saveDemoState(ds);
        setNotifications(ds.notifications);
        setRejectId(null);
        setRejectReason("");
        setNotice(`Assignment ${decision === "accept" ? "accepted" : "rejected"} in Demo Mode.`);
        return;
      }

      const res = await fetch(`/api/notifications/${encodeURIComponent(notif.id)}/respond`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          ...(decision === "reject" && rejectReason.trim() ? { rejectionReason: rejectReason.trim() } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message ?? "Failed to submit response.");
      }
      setRejectId(null);
      setRejectReason("");
      setNotice(`Confirmed: Assignment ${decision === "accept" ? "accepted" : "rejected"} and agency notified.`);
      await loadData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process response.");
    } finally {
      setRespondingId(null);
    }
  };

  return (
    <AppShell
      role="freelancer"
      title="Freelancer Dashboard"
      subtitle={profile ? `Welcome back, ${profile.name}` : "Your collaboration overview"}
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => loadData(true)} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Link href="/freelancer/discover">
            <Button size="sm">Discover Agencies</Button>
          </Link>
        </div>
      }
    >
      {loading && <LoadingState rows={4} />}
      {error && <ErrorState message={error} onRetry={() => loadData(true)} />}
      {notice && <SuccessBanner message={notice} />}

      {!loading && !error && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Assigned Projects" value={projects.length} hint="Live sync" icon={FolderKanban} />
            <MetricCard
              label="Skills Listed"
              value={profile?.skills.length ?? 0}
              hint={profile?.availability || "Update profile"}
              icon={Award}
            />
            <MetricCard
              label="Pending Invitations"
              value={
                notifications.filter((n) => n.requiresResponse && n.responseStatus === "pending_response").length
              }
              hint="Action needed"
              icon={CheckSquare}
            />
            <MetricCard
              label="Unread Notifications"
              value={notifications.filter((n) => !n.read).length}
              hint="Real-time feed"
              icon={MessageSquare}
            />
          </div>

          {/* Notifications & Accept / Reject Invitations */}
          <ActivityFeed />
          <Card id="notifications">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-indigo-600" /> Notifications &amp; Invitations
              </CardTitle>
              <Badge variant="blue">{notifications.length} Total</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No notifications yet. When an agency assigns you work or reviews a submission, it appears here.
                </p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-slate-900">{n.title}</h4>
                          {n.responseStatus !== "info" && (
                            <Badge
                              variant={
                                n.responseStatus === "accepted"
                                  ? "success"
                                  : n.responseStatus === "rejected"
                                    ? "default"
                                    : "warning"
                              }
                            >
                              {n.responseStatus.replace("_", " ")}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{n.description}</p>
                        <p className="text-[11px] text-slate-400 mt-1">{n.createdAt}</p>
                      </div>

                      {n.requiresResponse && n.responseStatus === "pending_response" && (
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            disabled={respondingId === n.id}
                            onClick={() => handleRespond(n, "accept")}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={respondingId === n.id}
                            onClick={() => setRejectId(rejectId === n.id ? null : n.id)}
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>

                    {rejectId === n.id && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                        <Input
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Optional rejection reason for the agency..."
                          className="flex-1"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={respondingId === n.id}
                          onClick={() => handleRespond(n, "reject")}
                        >
                          Confirm Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <div className="freelancer-projects grid gap-6 lg:grid-cols-3 items-stretch">
            <Card className="lg:col-span-2 flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle id="projects" className="scroll-mt-40">
                  Assigned Projects &amp; Briefs
                </CardTitle>
                <Link href="/freelancer/profile" className="text-xs font-medium text-blue-600 hover:underline">
                  Edit profile →
                </Link>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 flex-1">
                {projects.length === 0 ? (
                  <p className="text-sm text-slate-500 col-span-2">
                    No assigned projects yet. Discover agencies or complete a skill assessment to receive
                    invitations.
                  </p>
                ) : (
                  projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="flex flex-col justify-between rounded-lg border border-slate-200 p-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="font-semibold text-slate-900 truncate">{proj.title}</h4>
                            <p className="text-xs text-slate-500">
                              {proj.agencyName} • Due {proj.dueDate}
                            </p>
                          </div>
                          <Badge variant="blue" className="shrink-0">
                            {proj.status}
                          </Badge>
                        </div>
                        <p className="mt-2 text-xs text-slate-600 line-clamp-2">
                          {proj.brief.overview || "Project brief pending agency completion."}
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                        <Link href={`/freelancer/projects/${proj.id}`}>
                          <Button size="sm">Workspace</Button>
                        </Link>
                        <Link href={`/freelancer/projects/${proj.id}/brief`}>
                          <Button variant="outline" size="sm">
                            Brief
                          </Button>
                        </Link>
                        <Link href={`/freelancer/projects/${proj.id}/tasks`}>
                          <Button variant="ghost" size="sm">
                            Assignments
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="flex flex-col justify-between">
              <CardHeader>
                <CardTitle>Skill Assessments</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
                  <Badge variant="blue" className="mb-2">
                    Verification
                  </Badge>
                  <h4 className="text-sm font-semibold text-slate-900">Complete Skill Assessments</h4>
                  <p className="mt-1 text-xs text-slate-500">
                    Prove your capabilities with rubric-backed practical tasks.
                  </p>
                </div>
                <Link href="/freelancer/assessments" className="block">
                  <Button className="w-full" size="sm">
                    Open Assessments <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
