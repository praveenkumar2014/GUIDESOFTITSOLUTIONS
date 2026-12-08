import Link from "next/link";
import { getPipelineRuns, getPipelines, getSourceFeeds, getStats } from "@/lib/data";
import { PipelineConsole } from "@/components/pipeline-console";
import { StatBlock, Tag } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "CI/CD pipelines · GuideSoft",
  description:
    "GitHub Actions style CI/CD with staged logs, coverage gates, headless browser E2E and auto-build from every monitored source.",
};

export default async function PipelinePage() {
  const [pipelines, runs, sources, stats] = await Promise.all([
    getPipelines(),
    getPipelineRuns(10),
    getSourceFeeds(),
    getStats(),
  ]);

  return (
    <main>
      <section className="relative overflow-hidden bg-brand-navy py-12 text-white">
        <div className="navy-grid absolute inset-0" />
        <div className="container-x relative">
          <nav className="flex items-center gap-2 text-[11px] font-semibold text-white/45">
            <Link href="/" className="hover:text-brand-lime">
              Home
            </Link>
            <span>/</span>
            <span className="text-white/80">CI/CD</span>
          </nav>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow text-brand-lime">Delivery platform</p>
              <h1 className="font-display mt-2 text-4xl font-black leading-[0.98] sm:text-5xl">
                CI/CD that auto-builds
                <br />
                <span className="text-brand-lime">from every source.</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65">
                Every program update flows through the same pipeline we teach: install → typecheck → build →
                Playwright journeys → deploy. Trigger a simulated build below and inspect the exact stage logs.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Tag tone="lime">GitHub Actions model</Tag>
                <Tag tone="white">Playwright E2E gate</Tag>
                <Tag tone="white">LLM eval suite</Tag>
                <Tag tone="white">Rollback ready</Tag>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <StatBlock dark value={`${stats.pipelineRuns}`} label="Runs recorded" detail="manual + auto" />
              <StatBlock dark value={`${stats.pipelineSuccessRate}%`} label="Success rate" detail="all pipelines" />
              <StatBlock dark value={`${(stats.pipelineAvgMs / 1000).toFixed(0)}s`} label="Avg duration" detail="end to end" />
              <StatBlock dark value={`${stats.sourceItems}`} label="Source items" detail={`${stats.sources} feeds`} />
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold text-brand-navy">Pipeline console</h2>
            <p className="text-[12px] text-brand-slate">
              Run a build, sync sources, then open a run to read stage-by-stage logs.
            </p>
          </div>
          <span className="rounded-full border border-brand-navy/10 bg-white px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-brand-slate">
            runner: ubuntu-24.04 · node 22
          </span>
        </div>

        <PipelineConsole pipelines={pipelines} runs={runs} sources={sources} />

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {[
            {
              title: "Quality gates, not vibes",
              items: ["Type generation + tsc", "Playwright chromium journeys", "Lighthouse + axe checks", "Coverage threshold 80%"],
            },
            {
              title: "AI guardrails in CI",
              items: ["Golden prompt datasets", "Groundedness scoring", "Token & latency budgets", "Cost alerts per batch"],
            },
            {
              title: "Source sync pipeline",
              items: ["Docs + release feeds crawl", "Skill graph normalisation", "Catalog validation", "Production deploy + healthcheck"],
            },
          ].map((block) => (
            <div key={block.title} className="rounded-2xl border border-brand-navy/10 bg-white p-5">
              <p className="font-display text-sm font-extrabold text-brand-navy">{block.title}</p>
              <ul className="mt-3 space-y-2">
                {block.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[12px] text-brand-slate">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-lime text-[9px] font-black text-brand-navy">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
