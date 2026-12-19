"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Search, Send, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";

interface InviteTargetOption {
  id: string;
  label: string;
}

interface FreelancerOption {
  id: string;
  name: string;
  role: string;
  isReal?: boolean;
}

interface InviteFreelancerPopoverProps {
  buttonLabel?: string;
  defaultFreelancer?: FreelancerOption | null;
  defaultTargetType?: "community" | "assessment" | "project";
  defaultTargetId?: string;
  onInvited?: (summary: string) => void;
}

export function InviteFreelancerPopover({
  buttonLabel = "Invite Freelancer",
  defaultFreelancer = null,
  defaultTargetType = "project",
  defaultTargetId = "",
  onInvited,
}: InviteFreelancerPopoverProps) {
  const [open, setOpen] = useState(false);
  const [freelancerQuery, setFreelancerQuery] = useState("");
  const [freelancers, setFreelancers] = useState<FreelancerOption[]>([]);
  const [selectedFreelancer, setSelectedFreelancer] = useState<FreelancerOption | null>(defaultFreelancer);
  const [targetType, setTargetType] = useState<"community" | "assessment" | "project">(defaultTargetType);
  const [targetId, setTargetId] = useState(defaultTargetId);
  const [targets, setTargets] = useState<Record<string, InviteTargetOption[]>>({
    community: [],
    assessment: [],
    project: [],
  });
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (defaultFreelancer) setSelectedFreelancer(defaultFreelancer);
  }, [defaultFreelancer]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (getDemoRole()) {
      const ds = loadDemoState();
      setFreelancers([
        { id: "demo-f1", name: ds.freelancerProfile.name, role: ds.freelancerProfile.headline },
        { id: "1", name: "Aarav Mehta", role: "Full-Stack Product Engineer" },
        { id: "2", name: "Priya Sharma", role: "Senior UI/UX Designer" },
        { id: "3", name: "Rohan Verma", role: "Video Editor & Motion Designer" },
      ]);
      const nextTargets = {
        community: (ds.communities ?? []).map((c) => ({ id: c.id, label: c.name })),
        assessment: ds.assessments.map((a) => ({ id: a.id, label: a.title })),
        project: ds.projects.map((p) => ({ id: p.id, label: p.title })),
      };
      setTargets(nextTargets);

      return;
    }

    const controller = new AbortController();
    setError(null);
    setSentNotice(null);
    setFreelancers([]);
    setTargets({ community: [], project: [], assessment: [] });
    Promise.all([
      fetch("/api/freelancers", { credentials: "include", signal: controller.signal }).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch("/api/communities", { credentials: "include", signal: controller.signal }).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch("/api/assessments", { credentials: "include", signal: controller.signal }).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch("/api/projects", { credentials: "include", signal: controller.signal }).then((r) =>
        r.ok ? r.json() : null,
      ),
    ])
      .then(([fJson, cJson, aJson, pJson]) => {
        if (controller.signal.aborted) return;
        if (!fJson || !cJson || !aJson || !pJson)
          setError("Some invitation options could not load. Close and reopen to retry.");
        const fList: FreelancerOption[] = (fJson?.data ?? []).map((f: any) => ({
          id: f.user_id,
          name: f.users?.full_name || f.users?.email || "Freelancer",
          role: f.headline || "BriefSetu Freelancer",
          isReal: true,
        }));
        setFreelancers(fList);
        const nextTargets = {
          community: (cJson?.data ?? []).map((c: any) => ({ id: c.id, label: c.name })),
          assessment: (aJson?.data ?? []).map((a: any) => ({ id: a.id, label: a.title })),
          project: (pJson?.data ?? []).map((p: any) => ({ id: p.id, label: p.title })),
        };
        setTargets(nextTargets);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Cannot load invitation options. Close and reopen to retry.");
      });
    return () => controller.abort();
  }, [open]);

  const currentOptions = targets[targetType] ?? [];
  const filteredFreelancers = freelancers.filter(
    (f) =>
      f.name.toLowerCase().includes(freelancerQuery.toLowerCase()) ||
      f.role.toLowerCase().includes(freelancerQuery.toLowerCase()),
  );

  const handleSendInvite = async () => {
    if (!selectedFreelancer) {
      setError("Select a freelancer first.");
      return;
    }
    const chosenTarget =
      currentOptions.find((o) => o.id === targetId) ?? (!targetId ? currentOptions[0] : undefined);
    if (!chosenTarget) {
      setError("Choose a destination");
      return;
    }
    setSending(true);
    setError(null);
    setSentNotice(null);

    try {
      const targetLabel = chosenTarget?.label ?? targetType;
      if (getDemoRole()) {
        const ds = loadDemoState();
        ds.notifications.unshift({
          id: `notif-${Date.now()}`,
          type: targetType === "project" ? "project_invite" : "assignment_invite",
          title: `Invited ${selectedFreelancer.name} to ${targetType}`,
          description: `${targetLabel}${message ? ` — "${message}"` : ""}`,
          projectId: targetType === "project" ? chosenTarget.id : undefined,
          communityId: targetType === "community" ? chosenTarget.id : undefined,
          assessmentId: targetType === "assessment" ? chosenTarget.id : undefined,
          createdAt: new Date().toISOString(),
          read: false,
          requiresResponse: false,
          responseStatus: "info",
        });
        saveDemoState(ds);
        window.dispatchEvent(new Event("inbox-change"));
        const msg = `Invited ${selectedFreelancer.name} to ${targetLabel}.`;
        setSentNotice(msg);
        onInvited?.(msg);
        return;
      }

      const assessment = targetType === "assessment";
      const response = await fetch(assessment ? "/api/assessments/" + chosenTarget.id : "/api/notifications", {
        method: assessment ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: targetType,
          target: chosenTarget.id,
          recipient: selectedFreelancer.id,
          freelancerId: selectedFreelancer.id,
        }),
      });
      if (!response.ok)
        throw Error("Invitation unavailable. Check destination, pending invitations and workspace migration.");
      window.dispatchEvent(new Event("inbox-change"));
      const msg = `Invitation sent to ${selectedFreelancer.name} (${targetLabel}).`;
      setSentNotice(msg);
      onInvited?.(msg);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send invitation. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="relative inline-block"
      ref={containerRef}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          setOpen(false);
          containerRef.current?.querySelector("button")?.focus();
        }
      }}
    >
      <Button size="sm" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <UserPlus className="h-3.5 w-3.5" /> {buttonLabel}
      </Button>

      {open && (
        <div className="ws-invite fixed inset-x-3 bottom-3 sm:absolute sm:inset-auto sm:right-0 sm:top-full z-50 mt-2 max-h-[70vh] overflow-auto sm:w-80 rounded-2xl border border-slate-700/60 bg-slate-900/95 p-4 text-slate-100 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Invite Freelancer</p>
            <button
              type="button"
              aria-label="Close invitation"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-3">
            {!defaultFreelancer && (
              <div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <Input
                    aria-label="Search freelancers"
                    value={freelancerQuery}
                    onChange={(e) => setFreelancerQuery(e.target.value)}
                    placeholder="Search freelancer..."
                    className="h-8 pl-8 text-xs"
                  />
                </div>
                <div className="mt-1.5 max-h-28 overflow-y-auto space-y-1 rounded-lg border border-slate-800 bg-slate-950/60 p-1">
                  {filteredFreelancers.map((f) => (
                    <button
                      key={f.id}
                      aria-pressed={selectedFreelancer?.id === f.id}
                      type="button"
                      onClick={() => setSelectedFreelancer(f)}
                      className={`w-full rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selectedFreelancer?.id === f.id
                          ? "bg-indigo-600/30 text-white border border-indigo-500/40"
                          : "text-slate-300 hover:bg-slate-800/70"
                      }`}
                    >
                      <span className="font-medium block">{f.name}</span>
                      <span className="text-[11px] text-slate-400">{f.role}</span>
                    </button>
                  ))}
                  {filteredFreelancers.length === 0 && (
                    <p className="px-2 py-2 text-[11px] text-slate-500">No freelancers match.</p>
                  )}
                </div>
              </div>
            )}

            {selectedFreelancer && (
              <div className="rounded-lg bg-slate-800/60 px-2.5 py-1.5 text-xs">
                <span className="text-slate-400">Selected: </span>
                <span className="font-semibold text-white">{selectedFreelancer.name}</span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-950/70 p-1">
              {(["community", "assessment", "project"] as const).map((t) => (
                <button
                  key={t}
                  aria-pressed={targetType === t}
                  type="button"
                  onClick={() => {
                    setTargetType(t);
                    setTargetId(targets[t]?.[0]?.id ?? "");
                  }}
                  className={`rounded-md py-1 text-[11px] font-medium capitalize transition-colors ${
                    targetType === t ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase text-slate-400">Select {targetType}</label>
              <select
                aria-label={"Select " + targetType}
                value={targetId || currentOptions[0]?.id || ""}
                onChange={(e) => setTargetId(e.target.value)}
                className="mt-1 h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {currentOptions.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
                {currentOptions.length === 0 && <option value="">No {targetType} available</option>}
              </select>
            </div>

            {error && (
              <p role="alert" className="text-[11px] text-rose-400">
                {error}
              </p>
            )}
            {sentNotice && (
              <p className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {sentNotice}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
                Close
              </Button>
              <Button size="sm" onClick={handleSendInvite} disabled={sending || !currentOptions.length}>
                <Send className="h-3 w-3" /> {sending ? "Sending..." : "Send Invite"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
