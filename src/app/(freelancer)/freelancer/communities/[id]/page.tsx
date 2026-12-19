"use client";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

type Message = {
  id: string;
  created_at: string;
  content: string;
  users: { full_name: string };
  attachments: { url: string; name: string }[];
};
export default function Community() {
  const { id } = useParams<{ id: string }>();
  const path = "/api/communities/" + id;
  const [community, setCommunity] = useState<{
    name: string;
    description: string;
    isMember: boolean;
    memberCount: number;
  }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [tests, setTests] = useState<{ id: string; title: string }[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tick, refresh] = useState(0);
  useEffect(() => {
    if (getDemoRole()) {
      const state = loadDemoState(),
        c = state.communities?.find((g) => g.id === id);
      if (!c) {
        setError("Community unavailable.");
        return;
      }
      setCommunity({
        name: c.name,
        description: c.description ?? "",
        isMember: c.members.some((m) => m.name === state.freelancerProfile.name),
        memberCount: c.members.length,
      });
      setMessages(
        (state.communityMessages ?? [])
          .filter((m) => m.communityId === id)
          .map((m) => ({
            id: m.id,
            content: m.content,
            created_at: m.createdAt,
            users: { full_name: m.senderName },
            attachments: m.attachmentUrl ? [{ url: m.attachmentUrl, name: m.attachmentName ?? "File" }] : [],
          })),
      );
      return;
    }
    let active = true;
    async function load() {
      try {
        const res = await fetch(path, { cache: "no-store" });
        if (!res.ok) throw Error("Unable to load community.");
        const group = (await res.json()).data;
        if (!active) return;
        setCommunity(group);
        if (!group.isMember) return;
        const history = await fetch(path + "/messages", { cache: "no-store" });
        if (!history.ok) throw Error("Message history unavailable.");
        const items = (await history.json()).data;
        if (active) setMessages(items);
        const assessments = await fetch("/api/assessments");
        if (assessments.ok) {
          const list = (await assessments.json()).data;
          if (active) setTests(list.filter((t: { community_id: string }) => t.community_id === id));
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Connection unavailable");
      }
    }
    load();
    const timer = setInterval(load, 12000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [path, id, tick]);
  async function submit() {
    if (getDemoRole()) {
      const state = loadDemoState(),
        name = state.freelancerProfile.name;
      if (community?.isMember)
        (state.communityMessages ??= []).push({
          id: crypto.randomUUID(),
          content: draft,
          communityId: id,
          senderName: name,
          senderRole: "freelancer",
          createdAt: new Date().toISOString(),
        });
      else
        state.communities
          ?.find((c) => c.id === id)
          ?.members.push({ id: "demo-freelancer", name, role: "freelancer", email: "" });
      saveDemoState(state);
      setDraft("");
      refresh((x) => x + 1);
      return;
    }
    setBusy(true);
    setError("");
    const joined = community?.isMember;
    const response = await fetch(path + (joined ? "/messages" : "/join"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: draft.trim() }),
    }).catch(() => null);
    if (response?.ok) {
      setDraft("");
      refresh((x) => x + 1);
    } else setError("Could not save. Please try again.");
    setBusy(false);
  }
  return (
    <AppShell role="freelancer" title={community?.name ?? "Community"} subtitle={community?.description}>
      {error && <p role="alert">{error}</p>}
      {community && (
        <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
          <Card className="p-5">
            {!community.isMember ? (
              <Button disabled={busy} onClick={submit}>
                Join community
              </Button>
            ) : (
              <>
                <div className="max-h-[58vh] overflow-auto space-y-4">
                  {!messages.length && "Start the conversation."}
                  {messages.map((m) => (
                    <article key={m.id} className="p-4 rounded-xl bg-slate-50">
                      <strong>{m.users.full_name}</strong>{" "}
                      <time className="text-xs text-slate-500">{new Date(m.created_at).toLocaleString()}</time>
                      <p className="whitespace-pre-wrap mt-2">{m.content}</p>
                      {m.attachments.map((file) => (
                        <a key={file.url} href={file.url} download={file.name} className="underline">
                          {file.name}
                        </a>
                      ))}
                    </article>
                  ))}
                </div>
                <form
                  className="flex gap-2 mt-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submit();
                  }}
                >
                  <input
                    aria-label="Message"
                    placeholder="Write a message"
                    className="border p-3 min-w-0 flex-1"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <Button disabled={busy || !draft.trim()}>Send</Button>
                </form>
              </>
            )}
          </Card>
          <Card className="p-5 h-fit">
            <h2>{community.memberCount} members</h2>
            {tests.map((t) => (
              <Link className="block mt-3 text-violet-600" href={"/freelancer/assessments/" + t.id} key={t.id}>
                {t.title} →
              </Link>
            ))}
          </Card>
        </div>
      )}
    </AppShell>
  );
}
