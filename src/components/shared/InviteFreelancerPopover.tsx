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
  const [selectedFreelancer, setSelectedFreelancer] = useState<FreelancerOption | null>(
    defaultFreelancer
  );
  const [targetType, setTargetType] = useState<"community" | "assessment" | "project">(
    defaultTargetType
  );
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
        community: [{ id: "demo-com-1", label: "Northstar Design & Frontend Guild (Demo)" }],
        assessment: ds.assessments.map((a) => ({ id: a.id, label: a.title })),
        project: ds.projects.map((p) => ({ id: p.id, label: p.title })),
      };
      setTargets(nextTargets);
      if (!targetId && nextTargets[targetType].length > 0) {
        setTargetId(nextTargets[targetType][0].id);
      }
      return;
    }

    Promise.all([
      fetch("/api/freelancers", { credentials: "include" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/communities", { credentials: "include" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/assessments", { credentials: "include" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/projects", { credentials: "include" }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([fJson, cJson, aJson, pJson]) => {
        const fList: FreelancerOption[] = (fJson?.data ?? []).map((f: any) => ({
          id: f.user_id,
          name: f.users?.full_name || f.users?.email || "Freelancer",
          role: f.headline || "BriefSetu Freelancer",
          isReal: true,
        }));
        setFreelancers(
          fList.length > 0
            ? fList
            : [
                { id: "1", name: "Aarav Mehta", role: "Full-Stack Product Engineer" },
                { id: "2", name: "Priya Sharma", role: "Senior UI/UX Designer" },
              ]
        );
        const nextTargets = {
          community: (cJson?.data ?? []).map((c: any) => ({ id: c.id, label: c.name })),
          assessment: (aJson?.data ?? []).map((a: any) => ({ id: a.id, label: a.title })),
          project: (pJson?.data ?? []).map((p: any) => ({ id: p.id, label: p.title })),
        };
        setTargets(nextTargets);
        if (!targetId && nextTargets[targetType].length > 0) {
          setTargetId(nextTargets[targetType][0].id);
        }
      })
      .catch(() => null);
  }, [open, targetType, targetId]);

  const currentOptions = targets[targetType] ?? [];
  const filteredFreelancers = freelancers.filter(
    (f) =>
      f.name.toLowerCase().includes(freelancerQuery.toLowerCase()) ||
      f.role.toLowerCase().includes(freelancerQuery.toLowerCase())
  );

  const handleSendInvite = async () => {
    if (!selectedFreelancer) {
      setError("Select a freelancer first.");
      return;
    }
    const chosenTarget = currentOptions.find((o) => o.id === targetId) ?? currentOptions[0];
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
          projectId: targetType === "project" ? chosenTarget?.id : undefined,
          createdAt: new Date().toISOString(),
          read: false,
          requiresResponse: false,
          responseStatus: "info",
        });
        saveDemoState(ds);
        const msg = `Invited ${selectedFreelancer.name} to ${targetLabel}.`;
        setSentNotice(msg);
        onInvited?.(msg);
        return;
      }

      if (targetType === "project" && chosenTarget?.id) {
        if (selectedFreelancer.isReal) {
          await fetch(`/api/projects/${chosenTarget.id}/assign`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ freelancerId: selectedFreelancer.id }),
          });
        }
        await fetch(`/api/projects/${chosenTarget.id}/messages`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `Invitation sent to ${selectedFreelancer.name} (${selectedFreelancer.role}) for ${targetLabel}.${message ? ` Note: ${message}` : ""}`,
          }),
        });
      } else if (targetType === "community" && chosenTarget?.id) {
        await fetch(`/api/communities/${chosenTarget.id}/messages`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `Invited ${selectedFreelancer.name} to join ${targetLabel}.${message ? ` Note: ${message}` : ""}`,
          }),
        });
      } else if (targetType === "assessment" && chosenTarget?.id) {
        await fetch(`/api/messages`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `Assessment invitation for "${targetLabel}" sent to ${selectedFreelancer.name}.${message ? ` Note: ${message}` : ""}`,
          }),
        }).catch(() => null);
      }

      const msg = `Invitation sent to ${selectedFreelancer.name} (${targetLabel}).`;
      setSentNotice(msg);
      onInvited?.(msg);
    } catch {
      setError("Failed to send invitation. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      <Button size="sm" onClick={() => setOpen((v) => !v)}>
        <UserPlus className="h-3.5 w-3.5" /> {buttonLabel}
      </Button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-700/60 bg-slate-900/95 p-4 text-slate-100 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Invite Freelancer
            </p>
            <button
              type="button"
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
                  type="button"
                  onClick={() => {
                    setTargetType(t);
                    setTargetId(targets[t]?.[0]?.id ?? "");
                  }}
                  className={`rounded-md py-1 text-[11px] font-medium capitalize transition-colors ${
                    targetType === t
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase text-slate-400">
                Select {targetType}
              </label>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="mt-1 h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {currentOptions.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
                {currentOptions.length === 0 && (
                  <option value="">Default {targetType}</option>
                )}
              </select>
            </div>

            <Textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Optional note (e.g. scope, timeline, next steps)..."
              className="text-xs min-h-[56px]"
            />

            {error && <p className="text-[11px] text-rose-400">{error}</p>}
            {sentNotice && (
              <p className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {sentNotice}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
                Close
              </Button>
              <Button size="sm" onClick={handleSendInvite} disabled={sending}>
                <Send className="h-3 w-3" /> {sending ? "Sending..." : "Send Invite"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
