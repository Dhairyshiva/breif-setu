"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { MessageThread } from "@/types";

export default function AgencyMessagesPage() {
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    api.getMessageThreads().then(setThreads);
  }, []);

  if (threads.length === 0) {
    return (
      <AppShell role="agency" title="Messages">
        <LoadingState rows={2} />
      </AppShell>
    );
  }

  const active = threads[0];

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setThreads((prev) =>
      prev.map((t, idx) =>
        idx === 0
          ? {
              ...t,
              messages: [
                ...t.messages,
                { id: String(Date.now()), sender: "me", text: draft, time: "Just now" },
              ],
            }
          : t
      )
    );
    setDraft("");
  };

  return (
    <AppShell role="agency" title="Messages" subtitle="Chat directly with your assigned freelancers">
      <Card className="flex flex-col h-[520px] overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">Aarav Mehta (Assigned Freelancer)</p>
            <p className="text-xs text-slate-500">Project: AI Client Onboarding Portal</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {active.messages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === "me" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-md rounded-xl px-4 py-2.5 text-sm ${
                  m.sender === "me" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-800"
                }`}
              >
                <p>{m.text}</p>
                <p className={`mt-1 text-[10px] ${m.sender === "me" ? "text-indigo-100" : "text-slate-400"}`}>
                  {m.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 px-3 pt-2.5 pb-1 flex flex-wrap gap-1.5 bg-slate-50/60">
          {[
            "Sounds good, please proceed!",
            "Can you share the updated Figma link?",
            "I've resolved the missing SLA details.",
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setDraft(chip)}
              className="rounded-full border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-50 cursor-pointer"
            >
              ✨ {chip}
            </button>
          ))}
        </div>
        <form onSubmit={sendMessage} className="border-t border-slate-200 p-3 flex gap-2 bg-white">
          <Input
            placeholder="Write a message to Aarav..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Button type="submit" size="md" className="bg-indigo-600 hover:bg-indigo-700">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </AppShell>
  );
}
