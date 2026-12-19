"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check, History } from "lucide-react";
import { Card } from "@/components/ui/card";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
type EventItem = { id: string; href: string; label: string; seen: boolean; happened_at: string };
export function ActivityFeed({ project }: { project?: string }) {
  const [rows, setRows] = useState<EventItem[]>([]);
  const [notice, setNotice] = useState("Loading activity…");
  const [limited, setLimited] = useState(false);
  const [unread, setUnread] = useState(false);
  useEffect(() => {
    if (getDemoRole() === "agency") {
      const notices = loadDemoState().notifications.filter((n) => !project || n.projectId === project);
      setRows(
        notices.map((n) => ({
          id: n.id,
          href: n.projectId
            ? "/agency/projects/" + n.projectId
            : n.communityId
              ? "/agency/communities?id=" + n.communityId
              : n.assessmentId
                ? "/agency/assessments?tab=published#" + n.assessmentId
                : "/agency/assessments?tab=published",
          label: n.title,
          seen: n.read,
          happened_at: n.createdAt,
        })),
      );
      setNotice("");
      return;
    }
    if (getDemoRole()) {
      setNotice("Activity history requires a connected account.");
      return;
    }
    let active = true;
    async function load() {
      try {
        const res = await fetch(
          "/api/notifications?events" + (project ? "&project=" + project : unread ? "&unread" : ""),
          { cache: "no-store" },
        );
        const json = await res.json();
        if (!res.ok) throw Error(json.error?.message || "Cannot load activity");
        if (active) {
          setRows(json.data.events);
          setLimited(!!json.data.limited);
          setNotice("");
        }
      } catch (e) {
        if (active) setNotice(e instanceof Error ? e.message : "Could not load activity");
      }
    }
    load();
    const timer = setInterval(load, 20000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [project, unread]);
  async function mark(row: EventItem) {
    if (getDemoRole() === "agency") {
      const state = loadDemoState();
      state.notifications = state.notifications.map((n) => (n.id === row.id ? { ...n, read: !row.seen } : n));
      saveDemoState(state);
      setRows((old) => old.map((r) => (r.id === row.id ? { ...r, seen: !r.seen } : r)));
      window.dispatchEvent(new Event("inbox-change"));
      return;
    }
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, seen: !row.seen }),
    }).catch(() => null);
    if (!res?.ok) {
      setNotice("Could not update read state.");
      return;
    }
    setRows((old) => old.map((r) => (r.id === row.id ? { ...r, seen: !row.seen } : r)));
    window.dispatchEvent(new Event("inbox-change"));
  }
  const items = rows.filter((row) => !unread || !row.seen);
  return (
    <Card className="p-5 mb-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="font-semibold">{project ? "Project timeline" : "Activity inbox"}</h2>
        {!project && !limited && (
          <button aria-pressed={unread} className="text-sm text-violet-600" onClick={() => setUnread(!unread)}>
            {unread ? "Show all" : "Unread only"}
          </button>
        )}
      </div>
      {notice || (!items.length && "No activity to show.")}
      {limited && (
        <p className="text-sm mb-4 text-slate-500">
          Showing project timestamps. Full history and read states require the workspace events migration.
        </p>
      )}
      <ol className={project ? "timeline max-h-96 overflow-y-auto" : "max-h-96 overflow-y-auto"}>
        {items.map((row) => (
          <li key={row.id} className="flex gap-3 items-center relative border-b border-stone-200 py-3">
            <span className="p-2 rounded-xl bg-violet-100 text-violet-700">
              {project ? <History size={16} /> : <Bell size={16} />}
            </span>
            <Link
              className={"flex-1 text-sm hover:underline " + (!project && !row.seen ? "font-semibold" : "")}
              href={row.href}
              onClick={() => {
                if (!project && !row.seen) void mark(row);
              }}
            >
              {row.label}
              <time className="block text-xs text-slate-500 font-normal mt-1">
                {Number.isFinite(Date.parse(row.happened_at))
                  ? new Date(row.happened_at).toLocaleString()
                  : row.happened_at}
              </time>
            </Link>
            {!project && !limited && (
              <button
                aria-label={row.seen ? "Mark unread" : "Mark read"}
                title={row.seen ? "Mark unread" : "Mark read"}
                className="rounded-full p-2 hover:bg-violet-100"
                onClick={() => mark(row)}
              >
                {row.seen ? <Check size={16} /> : <span className="block size-3 rounded-full bg-violet-600" />}
              </button>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}
