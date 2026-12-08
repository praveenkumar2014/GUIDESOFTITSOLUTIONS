import Link from "next/link";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import type { Agent, Pipeline } from "@/db/schema";
import type { TechTile } from "@/lib/tech-stack";
import { aiTiles, posterTiles } from "@/lib/tech-stack";
import { ArrowLink, MonogramTile, SectionHeading, StatBlock, Tag } from "@/components/ui";

type HeroProps = {
  stats: {
    learners: number;
    courses: number;
    placementRate: number;
    agentRuns: number;
    pipelineSuccessRate: number;
    sources: number;
  };
  agents: Agent[];
  pipelines: Pipeline[];
};

function ConsoleRow({ label, value, state }: { label: string; value: string; state: "ok" | "run" | "warn" }) {
  const dot = state === "ok" ? "bg-emerald-400" : state === "run" ? "bg-brand-lime live-dot" : "bg-amber-400";
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 py-2.5 last:border-0">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
        <span className="truncate text-[12px] font-semibold text-white/85">{label}</span>
      </div>
      <span className="shrink-0 font-mono text-[10px] uppercase tracking-wide text-white/45">{value}</span>
    </div>
  );
}

export function Hero({ stats, agents, pipelines }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-brand-lime">
      <div className="dot-grid absolute inset-0 opacity-70" />
      <div className="absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-white/40 blur-3xl" />
      <div className="absolute -right-10 top-0 h-64 w-64 rounded-full bg-brand-lime-deep/50 blur-3xl" />

      <div className="container-x relative grid gap-8 py-10 sm:gap-10 sm:py-12 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:py-16">
        <Stagger className="min-w-0" step={0.07}>
          <StaggerItem>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-navy px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-lime live-dot" />
              IT solutions &amp; training center · Online + classroom
            </div>
          </StaggerItem>

          <StaggerItem>
            <h1 className="font-display mt-4 text-[2.4rem] font-black leading-[0.94] tracking-tight text-brand-navy sm:mt-5 sm:text-[3.6rem] lg:text-[4.1rem]">
              Are you trying
              <br />
              for an{" "}
              <span className="relative inline-block">
                IT job
                <span className="absolute inset-x-0 bottom-1 -z-0 h-3 -rotate-1 bg-brand-flame/80 sm:h-4" />
                <span className="relative z-10">?</span>
              </span>
            </h1>
          </StaggerItem>

          <StaggerItem>
            <p className="font-display mt-4 max-w-xl text-[1.2rem] font-extrabold leading-tight text-brand-navy sm:mt-5 sm:text-[1.7rem]">
              100% assured placement through <span className="text-brand-flame">AI-era IT software trainings.</span>
            </p>
            <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-brand-navy/75 sm:text-sm">
              {stats.courses} live programs across AI agents, full-stack, cloud, QA and SAP — taught by working
              engineers, backed by an AI copilot, headless browser agents and a real CI/CD pipeline.
            </p>
          </StaggerItem>

          <StaggerItem>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href="/courses"
                className="rounded-full bg-brand-navy px-6 py-3.5 text-center text-sm font-bold text-white shadow-[0_18px_30px_-18px_rgba(11,31,56,0.9)] transition hover:bg-brand-navy-soft"
              >
                Explore programs &amp; enroll
              </Link>
              <Link
                href="/copilot"
                className="flex items-center justify-center gap-2 rounded-full border-2 border-brand-navy/20 bg-white/70 px-5 py-3 text-sm font-bold text-brand-navy transition hover:border-brand-navy"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-navy text-[10px] font-black text-brand-lime">
                  AI
                </span>
                Ask the copilot
              </Link>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-brand-navy/70 sm:mt-6 sm:gap-x-5">
              <a href="tel:+918884162999" className="flex items-center gap-1.5 hover:text-brand-flame">
                <span className="text-brand-flame">☎</span> 888 4162 999
              </a>
              <a href="tel:+918500647979" className="flex items-center gap-1.5 hover:text-brand-flame">
                <span className="text-brand-flame">☎</span> 8500 64 7979
              </a>
              <span className="hidden h-3 w-px bg-brand-navy/20 sm:block" />
              <span>Hyderabad · Online worldwide</span>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-7 sm:grid-cols-4">
              {[
                { value: stats.learners / 1000, decimals: 1, suffix: "k+", label: "Learners trained" },
                { value: stats.placementRate, suffix: "%", label: "Placement support" },
                { value: stats.agentRuns, suffix: "+", label: "Agent runs" },
                { value: stats.pipelineSuccessRate, suffix: "%", label: "Builds green" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-brand-navy/10 bg-white/60 px-3 py-2 backdrop-blur-sm transition hover:border-brand-navy/25 hover:bg-white/80"
                >
                  <p className="font-display text-lg font-extrabold text-brand-navy">
                    <CountUp to={item.value} decimals={item.decimals ?? 0} suffix={item.suffix ?? ""} />
                  </p>
                  <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-brand-navy/55">{item.label}</p>
                </div>
              ))}
            </div>
          </StaggerItem>
        </Stagger>

        <Reveal className="relative min-w-0" y={26} amount={0.05}>
          <div className="absolute -right-3 -top-3 z-10 rotate-3 rounded-xl bg-brand-flame px-3 py-2 text-[10px] font-black uppercase tracking-wider text-white shadow-lg">
            24×7 AI study desk
          </div>
          <div className="overflow-hidden rounded-3xl border border-brand-navy/20 bg-brand-navy shadow-[0_40px_80px_-40px_rgba(11,31,56,0.9)]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-flame" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand-lime" />
                <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-white/45">
                  guidesoft · live ops
                </span>
              </div>
              <span className="rounded-full border border-brand-lime/30 bg-brand-lime/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-brand-lime">
                production
              </span>
            </div>

            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <div>
                <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">Agent fleet</p>
                {agents.slice(0, 3).map((agent) => (
                  <ConsoleRow
                    key={agent.slug}
                    label={agent.name}
                    value={agent.kind === "browser" ? "headless chrome" : agent.kind === "llm" ? "llm sdk" : agent.kind}
                    state={agent.status === "online" ? "ok" : "warn"}
                  />
                ))}
                <Link
                  href="/agents"
                  className="mt-3 block rounded-lg bg-brand-lime px-3 py-2 text-center text-[11px] font-bold text-brand-navy transition hover:bg-white"
                >
                  Run a browser agent →
                </Link>
              </div>

              <div>
                <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">CI/CD pipeline</p>
                {pipelines.slice(0, 3).map((pipeline) => (
                  <ConsoleRow
                    key={pipeline.slug}
                    label={pipeline.name}
                    value={pipeline.status === "success" ? "passed" : pipeline.status}
                    state={pipeline.status === "success" ? "ok" : "warn"}
                  />
                ))}
                <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                  <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">Sources synced</p>
                  <p className="font-display text-base font-extrabold text-brand-lime">
                    {stats.sources} <span className="text-[10px] font-semibold text-white/50">live feeds → auto-build</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mx-4 mb-4 rounded-xl border border-white/10 bg-black/20 p-3 font-mono text-[10px] leading-relaxed text-white/60">
              <p className="text-brand-lime">$ curl guidesoft.ai/api/agents/chrome-scout/run</p>
              <p>✓ chromium launched · docs rendered · 42 topics extracted</p>
              <p>✓ syllabus diff → 3 modules updated · tokens 1840 · 2.1s</p>
            </div>
          </div>

          <div className="float-soft absolute -bottom-6 -left-4 hidden max-w-[210px] rounded-2xl border border-brand-navy/10 bg-white p-3 shadow-xl sm:block">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-navy text-[10px] font-black text-brand-lime">
                AI
              </span>
              <div>
                <p className="text-[11px] font-bold text-brand-navy">Copilot recommended</p>
                <p className="text-[10px] text-brand-slate">AI Agent Engineering · 14 wks</p>
              </div>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-navy/10">
              <div className="h-full w-[86%] rounded-full bg-brand-flame" />
            </div>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-brand-slate">Match with your profile · 86%</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function SkillGroup({ title, tiles, note }: { title: string; tiles: TechTile[]; note: string }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/85">{title}</p>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-white/55">{note}</p>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-9">
        {tiles.map((tile) => (
          <MonogramTile key={`${title}-${tile.label}`} tile={tile} />
        ))}
      </div>
    </div>
  );
}

export function SkillsBand() {
  return (
    <section className="relative overflow-hidden bg-brand-flame">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.18),transparent_55%)]" />
      <div className="container-x relative py-10 sm:py-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-white/70">Every stack on our poster — plus the AI stack</p>
          <h2 className="font-display mt-2 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
            Our experts help you develop the technical skills employers hire for
          </h2>
          <p className="mt-2 text-[13px] text-white/80">
            Programs refresh automatically as browser agents detect new releases in vendor documentation.
          </p>
        </div>

        <div className="mt-7 space-y-6">
          <Reveal delay={0.05}>
            <SkillGroup
              title="AI & agentic engineering — added 2026"
              tiles={aiTiles}
              note="LLM SDK · RAG · browser agents"
            />
          </Reveal>
          <Reveal delay={0.12}>
            <SkillGroup
              title="Core training catalog"
              tiles={posterTiles}
              note="33 stacks · 24 programs · one placement cell"
            />
          </Reveal>
        </div>

        <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-white/25 pt-5 sm:flex-row">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
            UX · UI · SAP · Cloud · Automation · Mobile · CMS · Agile · Multimedia
          </p>
          <Link
            href="/courses"
            className="rounded-full bg-white px-5 py-2.5 text-xs font-black uppercase tracking-wider text-brand-flame transition hover:bg-brand-navy hover:text-brand-lime"
          >
            Browse every program →
          </Link>
        </div>
      </div>
    </section>
  );
}

const campusPhotos = [
  {
    src: "https://images.pexels.com/photos/33920044/pexels-photo-33920044.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=675&w=900",
    alt: "Students working on laptops in a GuideSoft IT training workshop",
    tag: "Classroom · Hyderabad",
    caption: "Small batches, working engineers as trainers",
  },
  {
    src: "https://images.pexels.com/photos/9159042/pexels-photo-9159042.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=675&w=900",
    alt: "Trainer reviewing code with learners in a classroom",
    tag: "Mentor reviews",
    caption: "Weekly 1:1 code and portfolio feedback",
  },
  {
    src: "https://images.pexels.com/photos/5212695/pexels-photo-5212695.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=675&w=900",
    alt: "Learners collaborating on a project with laptops",
    tag: "Online cohorts",
    caption: "Live sessions, recordings and squad projects",
  },
];

export function CampusStrip() {
  return (
    <section className="bg-white py-14">
      <div className="container-x">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow text-brand-flame">Inside GuideSoft</p>
            <h2 className="font-display mt-2 text-2xl font-extrabold leading-tight text-brand-navy sm:text-3xl">
              Classroom energy. Production discipline.
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-brand-slate">
              You learn the way teams actually work: standups, code reviews, a CI/CD pipeline for every project and a
              mentor who has shipped the stack before.
            </p>
          </div>
          <div className="flex gap-2">
            <Tag tone="lime">Online</Tag>
            <Tag tone="navy">Classroom</Tag>
            <Tag tone="flame">Corporate</Tag>
          </div>
        </div>

        <Stagger className="mt-6 grid gap-3 sm:grid-cols-3" step={0.09}>
          {campusPhotos.map((photo) => (
            <StaggerItem key={photo.src} className="group relative overflow-hidden rounded-2xl border border-brand-navy/10 bg-brand-navy">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="h-48 w-full object-cover opacity-95 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100 sm:h-56"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/25 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-4">
                <span className="rounded-full bg-brand-lime px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-brand-navy">
                  {photo.tag}
                </span>
                <p className="mt-2 text-[12.5px] font-bold leading-snug text-white">{photo.caption}</p>
              </figcaption>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function PlatformSection({
  agents,
  pipelines,
  stats,
  engineLabel,
}: {
  agents: Agent[];
  pipelines: Pipeline[];
  stats: { agentRuns: number; agentTokens: number; pipelineSuccessRate: number; sourceItems: number };
  engineLabel: string;
}) {
  return (
    <section className="relative overflow-hidden bg-brand-navy py-16 text-white">
      <div className="navy-grid absolute inset-0" />
      <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-brand-lime/10 blur-3xl" />
      <div className="container-x relative">
        <SectionHeading
          theme="light"
          eyebrow="The AI-native learning platform"
          title={
            <>
              Agents run the busywork.
              <br />
              You focus on the <span className="text-brand-lime">skills.</span>
            </>
          }
          description="The same infrastructure we teach is the infrastructure we run: headless browser agents, LLM SDK integrations and CI/CD pipelines that auto-build from every monitored source."
          action={<ArrowLink href="/agents" theme="light">Open the agent console</ArrowLink>}
        />

        <Stagger className="mt-9 grid gap-4 lg:grid-cols-3" step={0.1}>
          <StaggerItem className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 transition-colors hover:border-brand-lime/30">
            <div className="flex items-center justify-between">
              <Tag tone="lime">Browser agents</Tag>
              <span className="font-mono text-[10px] text-white/40">headless chrome</span>
            </div>
            <h3 className="font-display mt-3 text-lg font-extrabold">Headless Chrome + Playwright fleet</h3>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              Launch a real headless session against any URL. The agent renders the page, extracts headings and links,
              then writes a curriculum-impact summary to PostgreSQL.
            </p>
            <div className="mt-4 space-y-2">
              {agents.filter((agent) => agent.kind === "browser").slice(0, 2).map((agent) => (
                <div key={agent.slug} className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                  <span className="text-[11px] font-semibold text-white/80">{agent.name}</span>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-brand-lime">{agent.engine.split(" ")[0]}</span>
                </div>
              ))}
            </div>
            <Link href="/agents" className="mt-4 inline-flex text-[11px] font-bold text-brand-lime underline decoration-brand-lime/40 underline-offset-4">
              Launch a live browser run →
            </Link>
          </StaggerItem>

          <StaggerItem className="rounded-2xl border border-brand-lime/25 bg-gradient-to-b from-brand-lime/[0.14] to-transparent p-5">
            <div className="flex items-center justify-between">
              <Tag tone="lime">LLM SDK</Tag>
              <span className="font-mono text-[10px] text-white/40">{engineLabel}</span>
            </div>
            <h3 className="font-display mt-3 text-lg font-extrabold">Copilot grounded in the live catalog</h3>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              An OpenAI-compatible SDK reads the PostgreSQL catalog at request time, so every recommendation has the
              current fee, duration, level and batch — with a local engine fallback if no key is configured.
            </p>
            <div className="mt-4 space-y-2 rounded-xl border border-white/10 bg-black/25 p-3 font-mono text-[10px] text-white/55">
              <p className="text-white/35">POST /api/assistant</p>
              <p className="text-brand-lime">&quot;I know React. What AI program fits me?&quot;</p>
              <p>→ Generative AI for Full-Stack Developers · 10 wks · ₹36,000</p>
            </div>
            <Link href="/copilot" className="mt-4 inline-flex text-[11px] font-bold text-brand-lime underline decoration-brand-lime/40 underline-offset-4">
              Chat with the copilot →
            </Link>
          </StaggerItem>

          <StaggerItem className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 transition-colors hover:border-brand-lime/30">
            <div className="flex items-center justify-between">
              <Tag tone="lime">CI/CD</Tag>
              <span className="font-mono text-[10px] text-white/40">github actions</span>
            </div>
            <h3 className="font-display mt-3 text-lg font-extrabold">Auto-build from all sources</h3>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              Crawl → normalise → validate → deploy. Every syllabus change runs through stages, and the release gate
              blocks regressions in Playwright journeys and LLM evals.
            </p>
            <div className="mt-4 space-y-2">
              {pipelines.slice(0, 3).map((pipeline) => (
                <div key={pipeline.slug} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                  <span className="truncate text-[11px] font-semibold text-white/80">{pipeline.name}</span>
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                      pipeline.status === "success" ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"
                    }`}
                  >
                    {pipeline.status}
                  </span>
                </div>
              ))}
            </div>
            <Link href="/pipeline" className="mt-4 inline-flex text-[11px] font-bold text-brand-lime underline decoration-brand-lime/40 underline-offset-4">
              Inspect the release pipeline →
            </Link>
          </StaggerItem>
        </Stagger>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatBlock dark value={`${stats.agentRuns}`} label="Agent tasks logged" detail="browser + LLM runs" />
          <StatBlock dark value={`${(stats.agentTokens / 1000).toFixed(1)}k`} label="Tokens processed" detail="SDK telemetry" />
          <StatBlock dark value={`${stats.pipelineSuccessRate}%`} label="Pipeline success" detail="all environments" />
          <StatBlock dark value={`${stats.sourceItems}`} label="Source items indexed" detail="docs · repos · feeds" />
        </div>
      </div>
    </section>
  );
}

const placementSteps = [
  { title: "Skill assessment", detail: "Copilot maps your background to a role and a 16-week plan." },
  { title: "Build + ship", detail: "Three portfolio products deployed through a real CI/CD pipeline." },
  { title: "Interview sprint", detail: "Mock panels, DSA drills and system-design reviews with mentors." },
  { title: "Placement cell", detail: "Resume marketing to partner requirements until you are placed." },
];

export function PlacementSection() {
  return (
    <section className="relative overflow-hidden bg-brand-cream py-16">
      <div className="line-grid absolute inset-0 opacity-60" />
      <div className="container-x relative grid gap-8 sm:gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <Reveal>
          <p className="eyebrow text-brand-flame">Placement, not just classes</p>
          <h2 className="font-display mt-2 text-3xl font-extrabold leading-[1.05] text-brand-navy sm:text-4xl">
            Are you trying for an IT job?
            <br />
            <span className="text-brand-flame">We start there.</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-brand-slate">
            Every GuideSoft program is built backwards from a hiring requirement. Trainers are working engineers, the
            placement cell runs until you are placed, and the AI copilot keeps your prep personal.
          </p>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              "100% assured placement support",
              "Online & classroom batches",
              "Trainer with 8–15 yrs experience",
              "Resume + GitHub portfolio rebuilt",
              "Unlimited mock interviews",
              "Course refresh access for 12 months",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[13px] font-semibold text-brand-navy">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-lime text-[9px] font-black text-brand-navy">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="tel:+918884162999"
              className="rounded-full bg-brand-flame px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-flame/20 transition hover:bg-brand-navy"
            >
              Call placement cell · 888 4162 999
            </a>
            <Link href="/courses" className="rounded-full border-2 border-brand-navy/15 px-5 py-2.5 text-sm font-bold text-brand-navy transition hover:border-brand-navy">
              See programs
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.15} y={28}>
          <div className="rounded-3xl border border-brand-navy/10 bg-white p-5 shadow-[0_30px_60px_-40px_rgba(11,31,56,0.5)] sm:p-7">
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-extrabold uppercase tracking-wider text-brand-navy">The placement sprint</p>
            <Tag tone="navy">4 stages</Tag>
          </div>
          <ol className="mt-5 space-y-5">
            {placementSteps.map((step, index) => (
              <li key={step.title} className="relative flex gap-4">
                {index < placementSteps.length - 1 && (
                  <span className="absolute left-[15px] top-8 h-full w-px border-l border-dashed border-brand-navy/20" />
                )}
                <span className="font-display relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-navy text-xs font-black text-brand-lime">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-bold text-brand-navy">{step.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-brand-slate">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-xl bg-brand-cream p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Our learners work at</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["TCS", "Infosys", "Accenture", "Cognizant", "Wipro", "Capgemini", "Deloitte", "Amazon", "HCL", "LTIMindtree"].map((company) => (
                <span key={company} className="rounded-md border border-brand-navy/10 bg-white px-2 py-1 text-[10px] font-bold text-brand-navy/70">
                  {company}
                </span>
              ))}
            </div>
          </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="bg-brand-cream pb-16">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-3xl bg-brand-lime px-6 py-10 sm:px-10">
          <div className="dot-grid absolute inset-0 opacity-60" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="eyebrow text-brand-navy/60">Admissions open · next batch Monday</p>
              <h2 className="font-display mt-2 max-w-xl text-2xl font-black leading-tight text-brand-navy sm:text-3xl">
                Book a free demo class, then decide. No fees until you meet the trainer.
              </h2>
              <p className="mt-2 text-[13px] font-semibold text-brand-navy/70">
                Online &amp; classroom · Hyderabad · 888 4162 999 / 8500 64 7979
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/courses"
                className="rounded-full bg-brand-navy px-6 py-3.5 text-center text-sm font-bold text-white transition hover:bg-brand-navy-soft"
              >
                Reserve a demo seat
              </Link>
              <Link
                href="/copilot"
                className="rounded-full border-2 border-brand-navy/20 px-6 py-3.5 text-center text-sm font-bold text-brand-navy transition hover:border-brand-navy"
              >
                Ask the copilot first
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
