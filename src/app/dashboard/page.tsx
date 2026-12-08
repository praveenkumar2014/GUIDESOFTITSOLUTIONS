import Link from "next/link";
import { getActivity, getAgents, getEnrollments, getPipelines, getSourceFeeds, getStats } from "@/lib/data";
import { getMarketplaceStats, getScrapeJobs } from "@/lib/marketplace";
import { getEngineInfo } from "@/lib/assistant";
import { EnrollmentTable } from "@/components/enrollment-table";
import { StatBlock, StatusPill, Tag } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ops dashboard · GuideSoft",
  description: "Live operations view: enrollments, agent fleet health, CI/CD status and source sync activity.",
};

function timeAgo(input: Date | string | null) {
  if (!input) return "never";
  const minutes = Math.round((Date.now() - new Date(input).getTime()) / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

const kindIcon: Record<string, string> = {
  agent: "◐",
  enrollment: "✦",
  pipeline: "▤",
  source: "◎",
  copilot: "AI",
  system: "•",
};

export default async function DashboardPage() {
  const [stats, enrollments, activity, agents, pipelines, sources, exploreStats, scrapeJobs] = await Promise.all([
    getStats(),
    getEnrollments(20),
    getActivity(8),
    getAgents(),
    getPipelines(),
    getSourceFeeds(),
    getMarketplaceStats(),
    getScrapeJobs(5),
  ]);
  const engine = getEngineInfo();

  const health = [
    { label: "PostgreSQL", value: "connected", ok: true, detail: "Drizzle ORM · live queries" },
    { label: "Agent runtime", value: `${agents.length} online`, ok: true, detail: "headless sessions available" },
    {
      label: "CI/CD",
      value: `${stats.pipelineSuccessRate}% green`,
      ok: stats.pipelineSuccessRate >= 80,
      detail: `${stats.pipelineRuns} runs recorded`,
    },
    {
      label: "LLM engine",
      value: engine.engine === "openai" ? "live model" : "local fallback",
      ok: true,
      detail: engine.model,
    },
    { label: "Sources", value: `${stats.sources} feeds`, ok: true, detail: `${stats.sourceItems} items indexed` },
  ];

  return (
    <main>
      <section className="relative overflow-hidden bg-brand-navy py-10 text-white">
        <div className="navy-grid absolute inset-0" />
        <div className="container-x relative">
          <nav className="flex items-center gap-2 text-[11px] font-semibold text-white/45">
            <Link href="/" className="hover:text-brand-lime">
              Home
            </Link>
            <span>/</span>
            <span className="text-white/80">Operations</span>
          </nav>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-brand-lime">Control room</p>
              <h1 className="font-display mt-1 text-3xl font-black sm:text-4xl">Operations dashboard</h1>
              <p className="mt-2 max-w-xl text-sm text-white/60">
                Enrollments, agent fleet, release pipelines and source sync — one view, live from PostgreSQL.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/agents" className="rounded-full bg-brand-lime px-4 py-2.5 text-[11px] font-black uppercase tracking-wider text-brand-navy">
                Agents
              </Link>
              <Link href="/pipeline" className="rounded-full border border-white/25 px-4 py-2.5 text-[11px] font-black uppercase tracking-wider text-white">
                CI/CD
              </Link>
              <Link href="/copilot" className="rounded-full border border-white/25 px-4 py-2.5 text-[11px] font-black uppercase tracking-wider text-white">
                Copilot
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-5">
            {health.map((item) => (
              <div key={item.label} className="rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${item.ok ? "bg-emerald-400" : "bg-rose-400"}`} />
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/45">{item.label}</p>
                </div>
                <p className="mt-1 text-[12px] font-bold text-white">{item.value}</p>
                <p className="truncate text-[9.5px] text-white/35">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatBlock value={`${stats.enrollments}`} label="Leads captured" detail="website + copilot" />
          <StatBlock value={`${stats.courses}`} label="Live programs" detail="6 tracks" />
          <StatBlock value={`${stats.agentRuns}`} label="Agent tasks" detail={`${(stats.agentTokens / 1000).toFixed(1)}k tokens`} />
          <StatBlock value={`${stats.pipelineSuccessRate}%`} label="Build success" detail={`${stats.sourceItems} source items`} />
        </div>

        <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            <EnrollmentTable enrollments={enrollments} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm font-extrabold text-brand-navy">Agent fleet</p>
                  <Link href="/agents" className="text-[10px] font-bold text-brand-slate underline underline-offset-2">
                    console →
                  </Link>
                </div>
                <div className="mt-2 divide-y divide-brand-navy/10">
                  {agents.map((agent) => (
                    <div key={agent.slug} className="flex items-center justify-between gap-2 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-semibold text-brand-navy">{agent.name}</p>
                        <p className="truncate font-mono text-[9px] text-brand-slate">
                          {agent.kind} · {agent.runs.toLocaleString("en-IN")} runs · {timeAgo(agent.lastRunAt)} ago
                        </p>
                      </div>
                      <StatusPill status={agent.status} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm font-extrabold text-brand-navy">Pipelines</p>
                  <Link href="/pipeline" className="text-[10px] font-bold text-brand-slate underline underline-offset-2">
                    console →
                  </Link>
                </div>
                <div className="mt-2 divide-y divide-brand-navy/10">
                  {pipelines.map((pipeline) => (
                    <div key={pipeline.slug} className="flex items-center justify-between gap-2 py-2">
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[11px] font-semibold text-brand-navy">{pipeline.name}</p>
                        <p className="text-[9px] text-brand-slate">
                          {pipeline.coverage}% coverage · {pipeline.buildSeconds}s · {pipeline.trigger}
                        </p>
                      </div>
                      <StatusPill status={pipeline.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-extrabold text-brand-navy">Activity feed</p>
                <Tag tone="slate">live</Tag>
              </div>
              <div className="mt-3 space-y-3">
                {activity.map((item) => (
                  <div key={item.id} className="flex gap-2.5">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-cream text-[9px] font-bold text-brand-navy">
                      {kindIcon[item.kind] ?? "•"}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-semibold leading-snug text-brand-navy">{item.title}</p>
                      <p className="truncate text-[10px] text-brand-slate">{item.detail}</p>
                      <p className="text-[9px] uppercase tracking-wider text-brand-slate/60">{timeAgo(item.createdAt)} ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-extrabold text-brand-navy">Explore marketplace</p>
                <Link href="/explore" className="text-[10px] font-bold text-[#0056d2] underline underline-offset-2">
                  open →
                </Link>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[#f6f9ff] px-2.5 py-2">
                  <p className="font-display text-base font-extrabold text-[#0056d2]">{exploreStats.listings}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">Programs</p>
                </div>
                <div className="rounded-lg bg-[#f6f9ff] px-2.5 py-2">
                  <p className="font-display text-base font-extrabold text-[#0056d2]">{exploreStats.partners}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">Partners</p>
                </div>
                <div className="rounded-lg bg-[#f6f9ff] px-2.5 py-2">
                  <p className="font-display text-base font-extrabold text-[#0056d2]">{exploreStats.jobs}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">Scrape jobs</p>
                </div>
                <div className="rounded-lg bg-[#f6f9ff] px-2.5 py-2">
                  <p className="font-display text-base font-extrabold text-[#0056d2]">{exploreStats.scraped}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">Imported</p>
                </div>
              </div>
              <div className="mt-2 divide-y divide-brand-navy/10">
                {scrapeJobs.map((job) => (
                  <div key={job.id} className="flex items-center justify-between gap-2 py-1.5">
                    <p className="truncate text-[10.5px] text-brand-navy">
                      {job.title ?? job.url ?? job.query ?? job.mode}
                    </p>
                    <span className="shrink-0 rounded-full bg-brand-cream px-1.5 py-0.5 font-mono text-[8.5px] uppercase text-brand-slate">
                      {job.engine}
                    </span>
                  </div>
                ))}
                {scrapeJobs.length === 0 && <p className="py-2 text-[10.5px] text-brand-slate">No scrape jobs yet.</p>}
              </div>
              <Link
                href="/scrape"
                className="mt-2 block rounded-lg bg-[#0056d2] py-2 text-center text-[10px] font-bold uppercase tracking-wider text-white"
              >
                Firecrawl console
              </Link>
            </div>

            <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-extrabold text-brand-navy">Source sync</p>
                <span className="font-mono text-[9px] uppercase tracking-wider text-brand-slate">
                  {stats.sourceItems} items
                </span>
              </div>
              <div className="mt-2 divide-y divide-brand-navy/10">
                {sources.slice(0, 5).map((source) => (
                  <div key={source.slug} className="flex items-center justify-between gap-2 py-1.5">
                    <p className="truncate text-[11px] text-brand-navy">{source.name}</p>
                    <span className="shrink-0 font-mono text-[9px] text-brand-slate">{timeAgo(source.lastSyncedAt)} ago</span>
                  </div>
                ))}
              </div>
              <Link
                href="/pipeline"
                className="mt-3 block rounded-lg bg-brand-navy py-2 text-center text-[10px] font-bold uppercase tracking-wider text-brand-lime"
              >
                Sync all sources
              </Link>
            </div>

            <div className="rounded-2xl border border-brand-navy/10 bg-brand-lime/30 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-navy">Placement cell</p>
              <p className="font-display mt-1 text-lg font-extrabold text-brand-navy">
                {stats.enrollments} learners in the pipeline
              </p>
              <p className="mt-1 text-[11px] text-brand-navy/70">
                Mock panels this week · {agents.length} AI agents preparing material
              </p>
              <div className="mt-2 flex gap-2">
                <a href="tel:+918884162999" className="rounded-full bg-brand-navy px-3 py-1.5 text-[10px] font-bold text-brand-lime">
                  888 4162 999
                </a>
                <a href="mailto:info@guideitsol.com" className="rounded-full border border-brand-navy/20 px-3 py-1.5 text-[10px] font-bold text-brand-navy">
                  Email
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
