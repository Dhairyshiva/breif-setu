"use client";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { ArrowUpRight, FileText } from "lucide-react";

export default function Library() {
  const [items, setItems] = useState<
    {
      id: string;
      title: string;
      description?: string;
      difficulty?: string;
      status?: string;
      is_published?: boolean;
    }[]
  >([]);
  const [status, setStatus] = useState("Loading…");
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (getDemoRole()) {
      setItems(
        (loadDemoState().communities ?? []).map((c) => ({
          id: c.id,
          title: c.name,
          status: c.members.length + " members",
        })),
      );
      setStatus("");
      return;
    }
    fetch("/api/communities", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw Error(json.error?.message || "Unable to load communities");
        setItems(
          json.data.map((c: { id: string; name: string; memberCount: number }) => ({
            id: c.id,
            title: c.name,
            status: c.memberCount + " members",
          })),
        );
        setStatus("");
      })
      .catch((e) => setStatus(e.message));
  }, []);
  const visible = items.filter((i) => i.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <AppShell role="freelancer" title="Communities" subtitle="Find a group and join the conversation">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <input
          className="border p-3 w-80"
          aria-label="Search communities"
          placeholder="Search communities"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {status || (!visible.length && "No matching communities.")}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((i) => (
          <Link key={i.id} href={"/freelancer/communities/" + i.id + ""}>
            <Card className="p-6 h-full">
              <ArrowUpRight className="float-right" />
              <FileText className="text-violet-500 mb-5" />
              <h2 className="font-semibold">{i.title}</h2>
              <p className="text-sm mt-2 text-slate-500">{i.difficulty || i.status?.replaceAll("_", " ")}</p>
            </Card>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
