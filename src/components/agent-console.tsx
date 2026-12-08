"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Agent, AgentStep, AgentTask } from "@/db/schema";

type RunResult = {
  id: number;
  agentName: string;
  objective: string;
  target: string | null;
  summary: string;
  steps: AgentStep[];
  tokens: number;
  model: string | null;
  durationMs: number;
  startedAt: string;
};

const kindStyles: Record<string, { bg: string; text: string; icon: string; label: string }> = {
  browser: { bg: "bg-brand-lime", text: "text-brand-navy", icon: "◐", label: "Headless Chrome" },
  crawler: { bg: "bg-emerald-300", text: "text-brand-navy", icon: "◎", label: "Crawler" },
  llm: { bg: "bg-sky-300", text: "text-brand-navy", icon: "✦", label: "LLM SDK" },
};

const presets = [
  { label: "Next.js docs diff", target: "https://nextjs.org/docs", objective: "Extract App Router documentation headings and flag syllabus updates" },
  { label: "Playwright releases", target: "https://playwright.dev/docs/release-notes", objective: "Summarise the latest Playwright release for the QA automation track" },
  { label: "React blog", target: "https://react.dev/blog", objective: "Detect React release changes and update the full-stack modules" },
  { label: "OpenAI docs", target: "https://platform.openai.com/docs", objective: "Capture new LLM SDK capabilities for the AI agent engineering program" },
];

export function AgentConsole({
  agents,
  tasks,
  engineLabel,
}: {
  agents: Agent[];
  tasks: AgentTask[];
  engineLabel: string;
}) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState(agents[0]?.slug ?? "");
  const [objective, setObjective] = useState("Extract documentation headings and flag syllabus updates");
  const [target, setTarget] = useState("https://nextjs.org/docs");
  const [running, setRunning] = useState(false);
  const [visibleSteps, setVisibleSteps] = useState(0);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState(tasks);
  const [expanded, setExpanded] = useState<number | null>(tasks[0]?.id ?? null);

  const agent = agents.find((item) => item.slug === selectedSlug) ?? agents[0];
  const isBrowser = agent?.kind === "browser" || agent?.kind === "crawler";

  async function run() {
    if (!agent) return;
    setRunning(true);
    setError(null);
    setResult(null);
    setVisibleSteps(0);
    try {
      const response = await fetch(`/api/agents/${agent.slug}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objective, target }),
      });
      const data = (await response.json()) as { ok: boolean; task?: RunResult; error?: string };
      if (!data.ok || !data.task) throw new Error(data.error ?? "Agent run failed");
      setResult(data.task);
      const steps = data.task.steps;
      steps.forEach((_, index) => {
        setTimeout(() => setVisibleSteps(index + 1), index * 420);
      });
      setHistory((prev) => [
        {
          id: data.task!.id,
          agentSlug: agent.slug,
          objective: data.task!.objective,
          target: data.task!.target,
          status: "success",
          steps,
          summary: data.task!.summary,
          tokens: data.task!.tokens,
          model: data.task!.model,
          durationMs: data.task!.durationMs,
          startedAt: new Date(data.task!.startedAt),
        },
        ...prev,
      ].slice(0, 12));
      setExpanded(data.task.id);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.5fr]">
      <div className="space-y-2.5">
        {agents.map((item) => {
          const style = kindStyles[item.kind] ?? kindStyles.llm;
          const active = item.slug === selectedSlug;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => {
                setSelectedSlug(item.slug);
                setResult(null);
                setVisibleSteps(0);
                setError(null);
              }}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-brand-navy bg-brand-navy text-white shadow-lg"
                  : "border-brand-navy/10 bg-white text-brand-navy hover:border-brand-navy/30"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`grid h-9 w-9 place-items-center rounded-xl text-sm font-black ${style.bg} ${style.text}`}>
                    {style.icon}
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold leading-tight">{item.name}</p>
                    <p className={`font-mono text-[9px] uppercase tracking-wider ${active ? "text-white/45" : "text-brand-slate"}`}>
                      {style.label}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                    item.status === "online"
                      ? active
                        ? "bg-brand-lime/15 text-brand-lime"
                        : "bg-emerald-50 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  <span className={`h-1 w-1 rounded-full ${item.status === "online" ? "bg-current" : "bg-amber-500"}`} />
                  {item.status}
                </span>
              </div>
              <p className={`mt-2 line-clamp-2 text-[11.5px] leading-relaxed ${active ? "text-white/65" : "text-brand-slate"}`}>
                {item.description}
              </p>
              <div className={`mt-3 flex items-center justify-between border-t pt-2 text-[10px] font-semibold ${
                active ? "border-white/10 text-white/45" : "border-brand-navy/10 text-brand-slate"
              }`}>
                <span>{item.engine}</span>
                <span>{item.runs.toLocaleString("en-IN")} runs · {item.successRate}%</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-brand-navy/10 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-lg font-extrabold text-brand-navy">{agent?.name} · live run</p>
              <p className="text-[11px] text-brand-slate">
                {isBrowser
                  ? "A headless session fetches and parses the page, then the LLM summary is written to Postgres."
                  : "Uses the LLM SDK with the live catalog as grounding context."}
              </p>
            </div>
            <span className="rounded-full border border-brand-navy/10 bg-brand-cream px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-brand-slate">
              engine · {engineLabel}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Objective</span>
              <input
                value={objective}
                onChange={(event) => setObjective(event.target.value)}
                className="w-full rounded-lg border border-brand-navy/15 bg-brand-cream/50 px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
                placeholder="What should the agent do?"
              />
            </label>
            {isBrowser && (
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">
                  Target URL (rendered headlessly)
                </span>
                <input
                  value={target}
                  onChange={(event) => setTarget(event.target.value)}
                  className="w-full rounded-lg border border-brand-navy/15 bg-brand-cream/50 px-3 py-2 font-mono text-xs text-brand-navy outline-none focus:border-brand-navy/50"
                  placeholder="https://example.com/docs"
                />
              </label>
            )}

            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setTarget(preset.target);
                    setObjective(preset.objective);
                  }}
                  className="rounded-full bg-brand-cream px-2.5 py-1 text-[10px] font-semibold text-brand-navy/70 transition hover:bg-brand-navy hover:text-brand-lime"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={run}
              disabled={running}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-flame px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-navy disabled:cursor-not-allowed disabled:opacity-60"
            >
              {running ? (
                <>
                  <span className="h-2 w-2 animate-ping rounded-full bg-white" />
                  Running {agent?.name}…
                </>
              ) : (
                <>▶ Run {agent?.name}</>
              )}
            </button>
            {error && <p className="rounded-lg bg-brand-flame/10 px-3 py-2 text-xs font-semibold text-brand-flame">{error}</p>}
          </div>
        </div>

        {(result || running) && (
          <div className="overflow-hidden rounded-2xl border border-brand-navy/20 bg-brand-navy text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${running ? "bg-amber-400 animate-pulse" : "bg-brand-lime"}`} />
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                  headless session · {result ? `${(result.durationMs / 1000).toFixed(1)}s` : "starting"}
                </span>
              </div>
              {result && (
                <span className="font-mono text-[10px] text-brand-lime">
                  {(result.tokens ?? 0).toLocaleString("en-IN")} tokens · {result.model}
                </span>
              )}
            </div>
            <div className="terminal-scroll max-h-[320px] overflow-y-auto p-4 font-mono text-[11px] leading-relaxed">
              <p className="text-white/40">$ POST /api/agents/{agent?.slug}/run</p>
              <p className="text-white/35">{">"} {result?.objective ?? objective}</p>
              {result
                ? result.steps.slice(0, visibleSteps).map((step, index) => (
                    <div key={step.label + index} className="mt-2 rise-in">
                      <p className="text-brand-lime">
                        ✓ [{index + 1}/{result.steps.length}] {step.label}
                        <span className="ml-1 text-white/30">{step.ms}ms</span>
                      </p>
                      <p className="pl-4 text-white/60">{step.detail}</p>
                    </div>
                  ))
                : [0, 1, 2].map((index) => (
                    <p key={index} className="mt-1 animate-pulse text-white/35">
                      … launching chromium, resolving DNS, settling network
                    </p>
                  ))}
              {result && visibleSteps >= result.steps.length && (
                <div className="mt-3 rounded-lg border border-brand-lime/25 bg-brand-lime/[0.07] p-3 rise-in">
                  <p className="mb-1 font-sans text-[10px] font-bold uppercase tracking-wider text-brand-lime">Agent summary</p>
                  <p className="font-sans text-[12px] leading-relaxed text-white/80">{result.summary}</p>
                  {result.target && (
                    <p className="mt-2 truncate font-mono text-[10px] text-white/35">target · {result.target}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-brand-navy/10 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-extrabold text-brand-navy">Recent task log</p>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-slate">PostgreSQL</span>
          </div>
          <div className="mt-3 divide-y divide-brand-navy/10">
            {history.slice(0, 6).map((task) => {
              const open = expanded === task.id;
              return (
                <div key={task.id} className="py-2.5">
                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : task.id)}
                    className="flex w-full items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-brand-navy">{task.objective}</p>
                      <p className="font-mono text-[10px] text-brand-slate">
                        {task.agentSlug} · {new Date(task.startedAt).toLocaleString("en-IN", { hour12: false })} ·{" "}
                        {task.tokens.toLocaleString("en-IN")} tokens
                      </p>
                    </div>
                    <span className="shrink-0 text-brand-slate">{open ? "−" : "+"}</span>
                  </button>
                  {open && (
                    <div className="mt-2 rounded-lg bg-brand-cream/80 p-3">
                      <p className="text-[12px] leading-relaxed text-brand-navy">{task.summary}</p>
                      <div className="mt-2 space-y-1">
                        {task.steps.map((step, index) => (
                          <p key={step.label + index} className="font-mono text-[10px] text-brand-slate">
                            <span className="text-emerald-600">✓</span> {step.label} · {step.ms}ms
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {history.length === 0 && <p className="py-4 text-xs text-brand-slate">No runs yet. Launch the agent.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
