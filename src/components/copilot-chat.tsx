"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

type Message = { role: "user" | "assistant"; content: string };

const suggestions = [
  "I know React — which AI program fits me?",
  "Compare SAP FICO and SAP ABAP fees",
  "How does the placement cell work?",
  "Explain the headless browser agents",
  "Best path for a fresher in QA automation?",
];

const GREETING =
  "**GuideSoft Copilot here.** I read the live program catalog — fees, batches, syllabus and placement data — so my answers match what admissions will tell you.\n\nTell me your background and target role, or pick a question below.";

function renderRich(content: string): ReactNode {
  return content.split("\n").map((line, lineIndex) => {
    const bullet = /^\s*[-•]\s+/.test(line);
    const text = bullet ? line.replace(/^\s*[-•]\s+/, "") : line;
    if (!text.trim()) return <div key={`gap-${lineIndex}`} className="h-2" />;
    const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
    const nodes = parts.map((part, index) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={index} className="font-bold text-brand-navy">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <span key={index}>{part}</span>
      ),
    );
    return bullet ? (
      <div key={lineIndex} className="flex gap-2">
        <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand-flame" />
        <p>{nodes}</p>
      </div>
    ) : (
      <p key={lineIndex}>{nodes}</p>
    );
  });
}

function createSession() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `sess-${Math.random().toString(36).slice(2, 12)}`;
}

function readOrCreateSession() {
  if (typeof window === "undefined") return "";
  let existing = "";
  try {
    existing = window.localStorage.getItem("guidesoft-copilot-session") ?? "";
  } catch {
    existing = "";
  }
  const id = existing || createSession();
  try {
    window.localStorage.setItem("guidesoft-copilot-session", id);
  } catch {
    // storage can be blocked; the session then lives only in memory
  }
  return id;
}

export function CopilotChat({ engineLabel, isLive }: { engineLabel: string; isLive: boolean }) {
  const [sessionId, setSessionId] = useState(readOrCreateSession);
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sessionId) return;
    const id = sessionId;
    fetch(`/api/assistant?sessionId=${id}`)
      .then((response) => response.json())
      .then((data: { ok: boolean; messages?: { role: string; content: string }[] }) => {
        if (data.ok && data.messages && data.messages.length > 0) {
          setMessages([
            { role: "assistant", content: GREETING },
            ...data.messages.map((message) => ({
              role: message.role === "user" ? ("user" as const) : ("assistant" as const),
              content: message.content,
            })),
          ]);
        }
      })
      .catch(() => undefined);
  }, [sessionId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || pending) return;
    setError(null);
    setInput("");
    const nextMessages: Message[] = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setPending(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: question,
          history: nextMessages.slice(-7, -1).map((message) => ({ role: message.role, content: message.content })),
        }),
      });
      const data = (await response.json()) as { ok: boolean; reply?: string; error?: string };
      if (!data.ok || !data.reply) throw new Error(data.error ?? "Copilot is unavailable right now.");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply! }]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  function newSession() {
    const id = createSession();
    setSessionId(id);
    try {
      window.localStorage.setItem("guidesoft-copilot-session", id);
    } catch {
      // ignore
    }
    setMessages([{ role: "assistant", content: GREETING }]);
    setError(null);
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-brand-navy/10 bg-white shadow-[0_30px_60px_-45px_rgba(11,31,56,0.55)]">
      <div className="flex items-center justify-between gap-3 border-b border-brand-navy/10 bg-brand-cream/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-navy text-[11px] font-black text-brand-lime">AI</span>
          <div>
            <p className="font-display text-sm font-extrabold leading-tight text-brand-navy">GuideSoft Copilot</p>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold text-brand-slate">
              <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-emerald-500" : "bg-brand-flame"}`} />
              {engineLabel} · catalog grounded
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={newSession}
          className="rounded-full border border-brand-navy/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-navy transition hover:border-brand-navy"
        >
          New chat
        </button>
      </div>

      <div ref={scrollRef} className="terminal-scroll h-[430px] space-y-3 overflow-y-auto px-4 py-4 sm:h-[480px]">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={`flex gap-2.5 ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.role === "assistant" && (
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-navy text-[9px] font-black text-brand-lime">
                AI
              </span>
            )}
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                message.role === "user"
                  ? "rounded-br-sm bg-brand-navy text-white"
                  : "rounded-bl-sm border border-brand-navy/10 bg-brand-cream/70 text-brand-navy/85"
              }`}
            >
              <div className={`chat-prose space-y-1 ${message.role === "user" ? "text-white" : ""}`}>
                {message.role === "assistant" ? renderRich(message.content) : message.content}
              </div>
            </div>
          </div>
        ))}

        {pending && (
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-navy text-[9px] font-black text-brand-lime">AI</span>
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-brand-navy/10 bg-brand-cream/70 px-3 py-3">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-slate"
                  style={{ animationDelay: `${dot * 120}ms` }}
                />
              ))}
              <span className="ml-2 text-[10px] font-semibold text-brand-slate">reading the catalog…</span>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-brand-navy/10 px-4 py-3">
        {error && <p className="mb-2 rounded-lg bg-brand-flame/10 px-3 py-2 text-[11px] font-semibold text-brand-flame">{error}</p>}
        <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => send(suggestion)}
              disabled={pending}
              className="shrink-0 rounded-full bg-brand-cream px-2.5 py-1 text-[10px] font-semibold text-brand-navy/70 transition hover:bg-brand-navy hover:text-brand-lime disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder="Ask about programs, fees, batches, placement or the AI stack…"
            className="max-h-24 min-h-[44px] flex-1 resize-none rounded-xl border border-brand-navy/15 bg-brand-cream/40 px-3 py-2.5 text-[13px] text-brand-navy outline-none focus:border-brand-navy/50"
          />
          <button
            type="submit"
            disabled={pending || !input.trim()}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-flame text-white transition hover:bg-brand-navy disabled:opacity-50"
            aria-label="Send message"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 10h13M11 5l5 5-5 5" />
            </svg>
          </button>
        </form>
        <p className="mt-2 text-center text-[9.5px] text-brand-slate/70">
          Answers use the live PostgreSQL catalog. Verify final fees with admissions · 888 4162 999
        </p>
      </div>
    </div>
  );
}
