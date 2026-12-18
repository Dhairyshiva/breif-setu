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

const STORAGE_KEY = "briefsetu_global_ai_chat_v1";

export function AiBriefAssistant() {
  const [mode, setMode] = useState<"closed" | "compact" | "maximized">("compact");
  const [open, setOpen] = useState(false);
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
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          setMessages(parsed.messages);
        }
        if (typeof parsed.open === "boolean") setOpen(parsed.open);
        if (parsed.mode === "maximized" || parsed.mode === "compact") setMode(parsed.mode);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ open, mode, messages }));
    } catch {}
  }, [open, mode, messages]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, open]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || sending) return;

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/brief/structure", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawInstructions: q }),
      });
      const json = await res.json();
      const b = json?.data?.brief;

      if (res.status === 401 || res.status === 403) {
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: "Sign in as an Agency (or use Explore Demo) to run live AI brief analysis, or paste project details here for guidance.",
          },
        ]);
        return;
      }

      if (b) {
        const parts: string[] = [];
        if (b.aiInsights?.requirementAnalysis) {
          parts.push(`Analysis: ${b.aiInsights.requirementAnalysis}`);
        }
        if (Array.isArray(b.missingFields) && b.missingFields.length > 0) {
          parts.push(`Missing fields (${b.missingFields.length}): ${b.missingFields.join(", ")}.`);
        }
        if (Array.isArray(b.aiInsights?.actionableRecommendations) && b.aiInsights.actionableRecommendations.length > 0) {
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
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Network error reaching AI Brief Assistant." },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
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
            mode === "maximized"
              ? "w-[92vw] sm:w-[540px] h-[72vh]"
              : "w-[88vw] sm:w-96 h-[420px]"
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
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="flex gap-2 shrink-0">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AI about briefs, scope, or tasks..."
                disabled={sending}
              />
              <Button type="submit" size="sm" disabled={sending || !input.trim()}>
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
