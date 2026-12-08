"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Pipeline, PipelineRun, PipelineStage, SourceFeed } from "@/db/schema";
import { StatusPill } from "@/components/ui";

type RunWithStringDate = Omit<PipelineRun, "createdAt"> & { createdAt: string | Date };

function timeAgo(input: string | Date | null) {
  if (!input) return "never";
  const delta = Date.now() - new Date(input).getTime();
  const minutes = Math.round(delta / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function PipelineConsole({
  pipelines: initialPipelines,
  runs: initialRuns,
  sources: initialSources,
}: {
  pipelines: Pipeline[];
  runs: RunWithStringDate[];
  sources: SourceFeed[];
}) {
  const router = useRouter();
  const [pipelines, setPipelines] = useState(initialPipelines);
  const [runs, setRuns] = useState<RunWithStringDate[]>(initialRuns);
  const [sources, setSources] = useState(initialSources);
  const [selectedRunId, setSelectedRunId] = useState<number | null>(initialRuns[0]?.id ?? null);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedRun = useMemo(
    () => runs.find((run) => run.id === selectedRunId) ?? runs[0] ?? null,
    [runs, selectedRunId],
  );

  async function runPipeline(pipeline: Pipeline) {
    setBusySlug(pipeline.slug);
    setError(null);
    setFlash(null);
    try {
      const response = await fetch(`/api/pipelines/${pipeline.slug}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          triggeredBy: "manual · console",
          commitMessage:
            pipeline.slug === "skills-sync"
              ? "chore(catalog): auto-build from all monitored sources"
              : `feat(${pipeline.name}): catalog + UI refresh from console`,
        }),
      });
      const data = (await response.json()) as { ok: boolean; run?: RunWithStringDate; error?: string };
      if (!data.ok || !data.run) throw new Error(data.error ?? "Pipeline failed to start");
      setRuns((prev) => [data.run!, ...prev].slice(0, 12));
      setSelectedRunId(data.run.id);
      setPipelines((prev) =>
        prev.map((item) =>
          item.slug === pipeline.slug
            ? { ...item, status: data.run!.status, lastRunAt: new Date(), buildSeconds: Math.round(data.run!.durationMs / 1000) }
            : item,
        ),
      );
      setFlash(
        `${pipeline.name} finished ${data.run.status} in ${(data.run.durationMs / 1000).toFixed(1)}s · commit ${data.run.commitSha}`,
      );
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusySlug(null);
    }
  }

  async function syncSources() {
    setSyncing(true);
    setError(null);
    setFlash(null);
    try {
      const response = await fetch("/api/sources/sync", { method: "POST" });
      const data = (await response.json()) as {
        ok: boolean;
        synced?: number;
        items?: number;
        at?: string;
        error?: string;
      };
      if (!data.ok) throw new Error(data.error ?? "Sync failed");
      setSources((prev) =>
        prev.map((feed) => ({ ...feed, status: "healthy", lastSyncedAt: new Date(data.at ?? Date.now()) })),
      );
      setFlash(`Auto-build triggered · ${data.synced} sources synced · ${data.items?.toLocaleString("en-IN")} items indexed`);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-4">
      {(flash || error) && (
        <div
          className={`rounded-xl border px-4 py-3 text-[12.5px] font-semibold ${
            error
              ? "border-brand-flame/30 bg-brand-flame/[0.06] text-brand-flame"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {error ?? flash}
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-2">
        {pipelines.map((pipeline) => (
          <div key={pipeline.slug} className="rounded-2xl border border-brand-navy/10 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display truncate text-sm font-extrabold text-brand-navy">{pipeline.name}</p>
                  <StatusPill status={pipeline.status} />
                </div>
                <p className="mt-1 truncate font-mono text-[10px] text-brand-slate">
                  {pipeline.repo} · {pipeline.branch} · {pipeline.environment}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-brand-cream px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-brand-slate">
                {pipeline.trigger}
              </span>
            </div>
            <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-brand-slate">{pipeline.description}</p>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-brand-navy/10 pt-3 text-center">
              <div>
                <p className="font-display text-sm font-extrabold text-brand-navy">{pipeline.coverage}%</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">Coverage</p>
              </div>
              <div>
                <p className="font-display text-sm font-extrabold text-brand-navy">{pipeline.buildSeconds}s</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">Build</p>
              </div>
              <div>
                <p className="font-display text-sm font-extrabold text-brand-navy">{timeAgo(pipeline.lastRunAt)}</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">Last run</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[10px] font-semibold text-brand-slate">
                <span className={`h-1.5 w-1.5 rounded-full ${pipeline.autoBuild ? "bg-emerald-500" : "bg-slate-400"}`} />
                auto-build {pipeline.autoBuild ? "on" : "off"} · {pipeline.stages.length} stages
              </span>
              <button
                type="button"
                onClick={() => runPipeline(pipeline)}
                disabled={busySlug !== null}
                className="rounded-full bg-brand-navy px-3.5 py-2 text-[11px] font-bold text-brand-lime transition hover:bg-brand-navy-soft disabled:opacity-50"
              >
                {busySlug === pipeline.slug ? "Building…" : "▶ Run build"}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div className="rounded-2xl border border-brand-navy/10 bg-white">
          <div className="flex items-center justify-between border-b border-brand-navy/10 px-4 py-3">
            <p className="font-display text-sm font-extrabold text-brand-navy">Recent runs</p>
            <span className="font-mono text-[10px] uppercase tracking-wider text-brand-slate">pipeline_runs</span>
          </div>
          <div className="divide-y divide-brand-navy/10">
            {runs.map((run) => (
              <button
                key={run.id}
                type="button"
                onClick={() => setSelectedRunId(run.id)}
                className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                  selectedRun?.id === run.id ? "bg-brand-cream" : "hover:bg-brand-cream/60"
                }`}
              >
                <span
                  className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                    run.status === "success" ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-brand-navy">{run.commitMessage}</p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-brand-slate">
                    {run.pipelineName} · {run.commitSha} · {run.branch} · {(run.durationMs / 1000).toFixed(1)}s
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-brand-slate/70">
                    {run.triggeredBy} · {timeAgo(run.createdAt)}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] uppercase ${
                    run.status === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {run.status}
                </span>
              </button>
            ))}
            {runs.length === 0 && <p className="px-4 py-6 text-xs text-brand-slate">No runs recorded yet.</p>}
          </div>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-brand-navy/20 bg-brand-navy text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate font-mono text-[11px] text-brand-lime">{selectedRun?.pipelineName ?? "pipeline"}</p>
                <p className="truncate font-mono text-[9px] text-white/35">
                  {selectedRun ? `commit ${selectedRun.commitSha} · ${selectedRun.branch}` : "select a run"}
                </p>
              </div>
              {selectedRun && <StatusPill status={selectedRun.status} />}
            </div>
            <div className="terminal-scroll max-h-[360px] overflow-y-auto p-4 font-mono text-[10.5px] leading-relaxed">
              {selectedRun ? (
                selectedRun.stages.map((stage: PipelineStage) => (
                  <div key={stage.name} className="mb-3">
                    <p className="mb-1 flex items-center justify-between text-brand-lime">
                      <span>
                        {stage.status === "success" ? "✓" : stage.status === "failed" ? "✗" : "↷"} {stage.name}
                      </span>
                      <span className="text-white/30">{(stage.ms / 1000).toFixed(1)}s</span>
                    </p>
                    <pre className="whitespace-pre-wrap break-words text-white/60">{stage.log}</pre>
                  </div>
                ))
              ) : (
                <p className="text-white/40">Waiting for a run…</p>
              )}
              {selectedRun && (
                <p className="mt-3 border-t border-white/10 pt-2 text-white/35">
                  workflow: github-actions · runner: ubuntu-24.04 · artifacts uploaded
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-sm font-extrabold text-brand-navy">Auto-build from all sources</p>
                <p className="mt-0.5 text-[11px] text-brand-slate">
                  {sources.length} feeds monitored by the Curriculum Crawler
                </p>
              </div>
              <button
                type="button"
                onClick={syncSources}
                disabled={syncing}
                className="shrink-0 rounded-full bg-brand-lime px-3.5 py-2 text-[11px] font-bold text-brand-navy transition hover:bg-brand-navy hover:text-brand-lime disabled:opacity-50"
              >
                {syncing ? "Syncing…" : "Sync all"}
              </button>
            </div>
            <div className="mt-3 divide-y divide-brand-navy/10">
              {sources.slice(0, 6).map((feed) => (
                <div key={feed.slug} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-semibold text-brand-navy">{feed.name}</p>
                    <p className="truncate font-mono text-[9.5px] text-brand-slate">
                      {feed.kind} · {feed.cadence} · {timeAgo(feed.lastSyncedAt)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-cream px-2 py-0.5 font-mono text-[9px] text-brand-slate">
                    {feed.items} items
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
