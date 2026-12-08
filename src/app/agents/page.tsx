import Link from "next/link";
import { getAgentTasks, getAgents, getStats } from "@/lib/data";
import { getEngineInfo } from "@/lib/assistant";
import { AgentConsole } from "@/components/agent-console";
import { StatBlock, Tag } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "AI Agents · GuideSoft",
  description:
    "Headless Chrome browser agents, crawlers and an LLM SDK gateway keeping the GuideSoft curriculum current — run one live.",
};

export default async function AgentsPage() {
  const [agents, tasks, stats] = await Promise.all([getAgents(), getAgentTasks(8), getStats()]);
  const engine = getEngineInfo();

  return (
    <main>
      <section className="relative overflow-hidden bg-brand-navy py-12 text-white">
        <div className="navy-grid absolute inset-0" />
        <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-brand-flame/20 blur-3xl" />
        <div className="container-x relative">
          <nav className="flex items-center gap-2 text-[11px] font-semibold text-white/45">
            <Link href="/" className="hover:text-brand-lime">
              Home
            </Link>
            <span>/</span>
            <span className="text-white/80">AI agents</span>
          </nav>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow text-brand-lime">Agent runtime · v2.6</p>
              <h1 className="font-display mt-2 text-4xl font-black leading-[0.98] sm:text-5xl">
                Headless Chrome,
                <br />
                <span className="text-brand-lime">browser agents</span> &amp; LLMs.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65">
                The training catalog is maintained by a small fleet of autonomous workers. Launch one yourself: a
                sandboxed headless session renders any URL, extracts its structure, and the LLM SDK writes a
                curriculum-impact summary into PostgreSQL.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Tag tone="lime">Playwright · Chromium</Tag>
                <Tag tone="white">OpenAI-compatible SDK</Tag>
                <Tag tone="white">Postgres task log</Tag>
                <Tag tone="white">Cost + token telemetry</Tag>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <StatBlock dark value={`${stats.agentRuns}`} label="Tasks logged" detail="last 30 days" />
              <StatBlock dark value={`${(stats.agentTokens / 1000).toFixed(1)}k`} label="Tokens" detail="SDK metered" />
              <StatBlock dark value={`${(stats.agentAvgMs / 1000).toFixed(1)}s`} label="Avg duration" detail="per task" />
              <StatBlock dark value={`${agents.length}`} label="Agents" detail="browser + LLM" />
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold text-brand-navy">Agent console</h2>
            <p className="text-[12px] text-brand-slate">Pick an agent, describe the objective, run it. Results persist.</p>
          </div>
          <span className="rounded-full border border-brand-navy/10 bg-white px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-brand-slate">
            engine: {engine.label}
          </span>
        </div>

        <AgentConsole agents={agents} tasks={tasks} engineLabel={engine.label} />
      </section>

      <section className="border-y border-brand-navy/10 bg-white py-12">
        <div className="container-x">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-brand-flame">Architecture</p>
              <h2 className="font-display mt-1 text-2xl font-extrabold text-brand-navy">How a run actually executes</h2>
            </div>
            <Link href="/pipeline" className="text-xs font-bold text-brand-navy underline decoration-brand-lime decoration-2 underline-offset-4">
              See the CI/CD pipeline →
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Session allocation",
                detail: "The API route validates input, resolves the agent from Postgres and opens an isolated browser context.",
              },
              {
                step: "02",
                title: "Headless render",
                detail: "Chromium fetches the target, waits for network settle, then extracts titles, H1/H2 outline, link count and text volume.",
              },
              {
                step: "03",
                title: "LLM reasoning",
                detail: "The LLM SDK receives structured extraction facts plus catalog titles and returns a scoped curriculum update.",
              },
              {
                step: "04",
                title: "Persist & notify",
                detail: "Steps, tokens, latency and the summary are written to agent_tasks; the activity feed and KPIs update instantly.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-brand-navy/10 bg-brand-cream/60 p-4">
                <span className="font-mono text-[10px] font-bold text-brand-flame">{item.step}</span>
                <p className="font-display mt-2 text-sm font-extrabold text-brand-navy">{item.title}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-brand-slate">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-brand-navy/15 bg-brand-navy text-white">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/45">llm-sdk.ts</span>
                <span className={`rounded-full px-2 py-0.5 font-mono text-[9px] uppercase ${
                  engine.engine === "openai" ? "bg-brand-lime/20 text-brand-lime" : "bg-amber-400/15 text-amber-300"
                }`}>
                  {engine.engine === "openai" ? "live model" : "local fallback"}
                </span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-white/70">
{`import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.LLM_BASE_URL,   // any compatible gateway
});

const summary = await client.chat.completions.create({
  model: process.env.LLM_MODEL ?? "${engine.model}",
  messages: [systemPrompt, catalogContext, extractedFacts],
  max_tokens: 280,
});`}
              </pre>
            </div>
            <div className="rounded-2xl border border-brand-navy/10 bg-white p-5">
              <p className="font-display text-sm font-extrabold text-brand-navy">Bring your own model</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-brand-slate">
                The copilot and all summarisation agents speak the OpenAI-compatible SDK. Point them at OpenAI, Azure
                OpenAI, Groq, Together or a local Ollama gateway with three environment variables:
              </p>
              <div className="mt-3 space-y-1.5">
                {[
                  { key: "OPENAI_API_KEY", note: "any provider key or gateway token" },
                  { key: "LLM_BASE_URL", note: "optional compatible endpoint" },
                  { key: "LLM_MODEL", note: "model id used for summaries and copilot" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-2 rounded-lg bg-brand-cream px-3 py-2">
                    <code className="font-mono text-[11px] font-bold text-brand-navy">{item.key}</code>
                    <span className="text-[10px] text-brand-slate">{item.note}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 rounded-lg border border-brand-navy/10 bg-brand-cream/50 px-3 py-2 text-[11px] text-brand-slate">
                Currently running: <strong className="text-brand-navy">{engine.label}</strong>. Without a key the copilot
                answers from a deterministic catalog engine, so the product always works.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
