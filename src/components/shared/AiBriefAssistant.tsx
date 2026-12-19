"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, MessageSquare, Minimize2, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ChatMsg {
  role: "user" | "ai";
  text: string;
}

type AssistantProps = {
  accountId: string;
  inline?: boolean;
  demo?: boolean;
  projectId?: string;
  projects?: { id: string; title: string; deadline?: string }[];
};
export function AiBriefAssistant(props: AssistantProps) {
  const [open, setOpen] = useState(false);
  const [choice, choose] = useState("");
  const current = props.projects?.find((p) => p.id === choice);
  const id = current?.id ?? (props.projectId === "new" ? undefined : props.projectId);
  const selector = props.projects?.length ? (
    <select
      className="ws-context"
      aria-label="Assistant project"
      value={current?.id ?? ""}
      onChange={(e) => choose(e.target.value)}
    >
      <option value="">General brief</option>
      {props.projects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.title}
        </option>
      ))}
    </select>
  ) : null;
  return (
    <Conversation
      key={props.accountId + ":" + id}
      {...props}
      projectId={id}
      open={open}
      setOpen={setOpen}
      selector={selector}
    />
  );
}

function Conversation({
  inline = false,
  demo = false,
  accountId,
  projectId,
  projects,
  selector,
  open,
  setOpen,
}: AssistantProps & { selector: React.ReactNode; open: boolean; setOpen: (open: boolean) => void }) {
  const storageKey = "briefsetu_chat:" + accountId + ":" + (projectId ?? "general");
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"closed" | "compact" | "maximized">("compact");

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "ai",
      text: "Hi! I am the BriefSetu AI Assistant. Ask me to structure messy client notes, detect missing requirements, suggest deliverables, or review assignment criteria from any tab.",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          setMessages(parsed.messages);
        }
        if (parsed.open && !demo) setOpen(true);
        if (parsed.mode === "maximized" || parsed.mode === "compact") setMode(parsed.mode);
      }
    } catch {
    } finally {
      setReady(true);
    }
  }, [demo, storageKey, setOpen]);

  useEffect(() => {
    try {
      if (!ready) return;
      sessionStorage.setItem(storageKey, JSON.stringify({ open, mode, messages: messages.slice(-40) }));
    } catch {}
  }, [open, mode, messages, demo, ready, storageKey]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, open]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || sending) return;
    setOpen(true);
    if (demo) {
      setMessages((prev) => [
        ...prev,
        { role: "user", text: q },
        {
          role: "ai",
          text: "Sign in with an agency account to generate a live AI brief. Demo data stays in this browser.",
        },
      ]);
      setInput("");
      return;
    }

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setSending(true);

    try {
      // The structure API persists a brief when given projectId. Chat is advisory only.
      let project = projects?.find((p) => p.id === projectId);
      if (projectId && !project) {
        const response = await fetch("/api/projects/" + encodeURIComponent(projectId), { cache: "no-store" });
        if (!response.ok) {
          setMessages((prev) => [
            ...prev,
            { role: "ai", text: "Project unavailable. Check access and try again." },
          ]);
          return;
        }
        project = (await response.json()).data;
      }
      const context = messages
        .filter((m) => m.role === "user")
        .slice(-4)
        .map((m) => m.text.slice(-1200));
      const rawInstructions = [
        project ? "Project: " + project.title + (project.deadline ? " · Deadline " + project.deadline : "") : "",
        ...context,
        q,
      ]
        .filter(Boolean)
        .join("\n");
      const res = await fetch("/api/ai/brief/structure", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawInstructions }),
      });
      const json = await res.json();
      const b = json?.data?.brief;

      if (res.status === 401 || res.status === 403) {
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: "Sign in with a live agency account to analyze a brief.",
          },
        ]);
        return;
      }

      if (b) {
        const parts: string[] = [];
        if (json.data.aiMode !== "llm") parts.push("AI unavailable. Showing rule-based checks.");
        if (b.projectDescription?.value) parts.push(b.projectDescription.value);
        if (b.deliverables?.value?.length) parts.push("Deliverables: " + b.deliverables.value.join(", "));
        if (b.aiInsights?.requirementAnalysis) {
          parts.push(`Analysis: ${b.aiInsights.requirementAnalysis}`);
        }
        if (Array.isArray(b.missingFields) && b.missingFields.length > 0) {
          parts.push(`Missing fields (${b.missingFields.length}): ${b.missingFields.join(", ")}.`);
        }
        if (
          Array.isArray(b.aiInsights?.actionableRecommendations) &&
          b.aiInsights.actionableRecommendations.length > 0
        ) {
          parts.push(`Next steps: ${b.aiInsights.actionableRecommendations.join(" • ")}`);
        }
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text:
              parts.join("\n\n") ||
              `Readiness Score: ${b.completenessScore ?? 0}%. Add deadline, budget, and deliverables for 100% readiness.`,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: json?.error?.message ?? "Could not process request." },
        ]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: "Network error reaching AI Brief Assistant." }]);
    } finally {
      setSending(false);
    }
  };

  if (inline && !open)
    return (
      <form className="ws-assistant" onSubmit={handleSend}>
        <Sparkles />
        <div>
          <h2>AI Brief Assistant</h2>
          <p>
            {demo ? "Sign in to generate briefs with AI." : "Turn your project notes into a structured brief."}
          </p>
        </div>
        {selector}
        <div className="ws-composer">
          <input
            aria-label="Brief notes"
            placeholder="Describe your project…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button aria-label="Send brief" disabled={!input.trim() || sending} className="ws-primary">
            <Send />
          </button>
        </div>
        <button className="ws-link" type="button" onClick={() => setOpen(true)}>
          Open Assistant
        </button>
      </form>
    );
  return (
    <div className="ws-chat fixed bottom-5 right-5 z-50">
      {!open ? (
        <Button
          type="button"
          onClick={() => {
            setOpen(true);
            setMode("compact");
          }}
          className="rounded-full shadow-lg bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5"
        >
          <MessageSquare className="h-4 w-4" />
          AI Brief Assistant
        </Button>
      ) : (
        <Card
          className={`shadow-2xl border-indigo-400/50 flex flex-col transition-all ${
            mode === "maximized" ? "w-[92vw] sm:w-[540px] h-[72vh]" : "w-[88vw] sm:w-96 h-[min(420px,75vh)]"
          }`}
        >
          <CardHeader className="flex flex-row items-center justify-between py-3 px-4 border-b border-slate-200 shrink-0">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-600" /> AI Brief Assistant
            </CardTitle>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMode(mode === "maximized" ? "compact" : "maximized")}
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label={mode === "maximized" ? "Restore size" : "Maximize AI Chat"}
                title={mode === "maximized" ? "Compact" : "Maximize"}
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Minimize AI Chat"
                title="Minimize"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setInput("");
                  setMessages([
                    {
                      role: "ai",
                      text: "Hi! I am the BriefSetu AI Assistant. Ask me to structure messy client notes or detect missing requirements.",
                    },
                  ]);
                }}
                className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                aria-label="Close AI Chat"
                title="Close & Clear"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </CardHeader>

          {selector}
          <CardContent className="p-3 flex-1 flex flex-col min-h-0 gap-3">
            <div className="flex-1 overflow-y-auto space-y-2.5 rounded-lg bg-slate-50 p-3 border border-slate-200 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg p-2.5 whitespace-pre-wrap leading-relaxed ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white ml-8"
                      : "bg-white text-slate-800 border border-slate-200 mr-4"
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {sending && <p role="status">Preparing your brief…</p>}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="flex gap-2 shrink-0">
              <Input
                aria-label="Message AI assistant"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AI about briefs, scope, or tasks..."
                disabled={sending}
              />
              <Button aria-label="Send message" type="submit" size="sm" disabled={sending || !input.trim()}>
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
