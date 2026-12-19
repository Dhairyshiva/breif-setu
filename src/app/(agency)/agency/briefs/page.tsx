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
      setItems(loadDemoState().projects);
      setStatus("");
      return;
    }
    fetch("/api/projects", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw Error(json.error?.message || "Unable to load projects");
        setItems(json.data);
        setStatus("");
      })
      .catch((e) => setStatus(e.message));
  }, []);
  const visible = items.filter((i) => i.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <AppShell role="agency" title="AI Brief Editor" subtitle="Choose a project to edit its brief">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <input
          className="border p-3 w-80"
          aria-label="Search projects"
          placeholder="Search projects"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Link className="bs-primary px-4 py-3" href="/agency/projects/new">
          + New project
        </Link>
      </div>
      {status || (!visible.length && "No matching projects.")}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((i) => (
          <Link key={i.id} href={"/agency/projects/" + i.id + "/brief"}>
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
