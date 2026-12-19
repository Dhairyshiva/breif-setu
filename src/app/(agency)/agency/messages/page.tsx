"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/StatusState";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { api, saveSampleThreadMessage } from "@/lib/api";
import type { MessageThread } from "@/types";

export default function AgencyMessagesPage() {
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const loadThreads = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await api.getMessageThreads();
      setThreads(data);
      setSelectedId((prev) => (prev && data.some((t) => t.id === prev) ? prev : (data[0]?.id ?? "")));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load conversations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getMessageThreads()
      .then((data) => {
        if (!active) return;
        setThreads(data);
        setSelectedId(data[0]?.id ?? "");
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load messages.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const matches = threads.filter((t) =>
    [t.participantName, t.lastMessage].join(" ").toLowerCase().includes(search.trim().toLowerCase()),
  );
  const activeThread = threads.find((t) => t.id === selectedId) ?? threads[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages.length, selectedId]);

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || !activeThread || sending) return;
    setSending(true);
    setError(null);

    try {
      const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const isLocalThread =
        activeThread.id === "msg-1" ||
        activeThread.id.startsWith("sample-") ||
        activeThread.id.startsWith("demo-");
      if (isLocalThread) {
        if (activeThread.id.startsWith("sample-")) {
          saveSampleThreadMessage(activeThread.id, text, nowTime);
        }
      } else {
        const res = await fetch(`/api/projects/${activeThread.id}/messages`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j?.error?.message ?? "Failed to send message.");
        }
      }

      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                lastMessage: text,
                timestamp: nowTime,
                messages: [...t.messages, { id: String(Date.now()), sender: "me", text, time: nowTime }],
              }
            : t,
        ),
      );
      setDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <AppShell
      role="agency"
      title="Messages"
      subtitle="Chat directly with your assigned freelancers"
      actions={
        <Button size="sm" variant="outline" onClick={() => loadThreads(true)} disabled={refreshing}>
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      }
    >
      {loading ? (
        <LoadingState rows={3} />
      ) : threads.length === 0 ? (
        <EmptyState
          title="No project conversations yet"
          description="Create a project or invite a freelancer to start messaging."
        />
      ) : (
        <div className="inbox-grid grid lg:grid-cols-12 rounded-2xl overflow-hidden border border-stone-200 bg-white">
          <Card className="lg:col-span-4 p-2 space-y-1 max-h-[560px] overflow-y-auto">
            <div className="p-2 mb-2">
              <h2 className="font-semibold mb-3">Conversations</h2>
              <input
                type="search"
                placeholder="Search conversations"
                aria-label="Search conversations"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border p-2 w-full text-sm"
              />
            </div>
            {!matches.length && <p className="px-3 text-sm">No matching conversations.</p>}
            {matches.map((t) => (
              <button
                key={t.id}
                aria-pressed={t.id === activeThread?.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full rounded-lg p-3 text-left transition-colors cursor-pointer ${
                  t.id === activeThread?.id ? "bg-violet-100 text-violet-950" : "hover:bg-slate-100 text-slate-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="thread-avatar" aria-hidden>
                    {t.participantName?.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-sm font-semibold truncate flex-1">{t.participantName}</span>
                  <span className="text-[11px] opacity-80">{t.timestamp}</span>
                </div>
                <p className="mt-1 text-xs opacity-85 truncate">{t.lastMessage}</p>
              </button>
            ))}
          </Card>

          <Card className="lg:col-span-8 flex flex-col h-[560px] overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">{activeThread?.participantName}</p>
                <p className="text-xs text-slate-500">{activeThread?.participantRole}</p>
              </div>
            </div>

            {error && (
              <div className="px-4 pt-3">
                <ErrorState message={error} />
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activeThread?.messages.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No messages in this thread yet. Say hello below!
                </div>
              ) : (
                activeThread?.messages.map((m) => (
                  <div key={m.id} className={`flex ${m.sender === "me" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-md rounded-xl px-4 py-2.5 text-sm ${
                        m.sender === "me"
                          ? "bg-violet-100 text-violet-950"
                          : "bg-slate-100 text-slate-900 border border-slate-200"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      <p
                        className={`mt-1 text-[10px] ${m.sender === "me" ? "text-violet-700" : "text-slate-500"}`}
                      >
                        {m.time}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={bottomRef} />
            </div>

            <div className="border-t border-slate-100 px-3 pt-2.5 pb-1 flex flex-wrap gap-1.5 bg-slate-50/60">
              {[
                "Sounds good, please proceed!",
                "Can you share the updated link?",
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

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="border-t border-slate-200 p-3 flex items-end gap-2 bg-white"
            >
              <Textarea
                rows={2}
                className="min-h-[44px] max-h-28 resize-none"
                placeholder="Type a message… (Enter to send, Shift+Enter for new line)"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={sending}
              />
              <Button
                type="submit"
                size="md"
                className="bg-indigo-600 hover:bg-indigo-700 shrink-0 h-11 px-4"
                disabled={sending || !draft.trim()}
              >
                <Send className="h-4 w-4" />
                {sending ? "Sending" : "Send"}
              </Button>
            </form>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
