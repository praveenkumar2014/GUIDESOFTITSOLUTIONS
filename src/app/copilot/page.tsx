import Link from "next/link";
import { getEngineInfo } from "@/lib/assistant";
import { getCourses, getStats } from "@/lib/data";
import { CopilotChat } from "@/components/copilot-chat";
import { Tag } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "AI Copilot · GuideSoft",
  description:
    "Ask the GuideSoft copilot for a learning path, fee comparison or placement plan — grounded in the live program catalog via an LLM SDK.",
};

export default async function CopilotPage() {
  const [engine, stats, courses] = await Promise.all([getEngineInfo(), getStats(), getCourses({ limit: 6 })]);
  const isLive = engine.engine === "openai";

  return (
    <main>
      <section className="relative overflow-hidden border-b border-brand-navy/10 bg-white py-10">
        <div className="dot-grid absolute inset-0 opacity-30" />
        <div className="container-x relative">
          <nav className="flex items-center gap-2 text-[11px] font-semibold text-brand-slate">
            <Link href="/" className="hover:text-brand-navy">
              Home
            </Link>
            <span>/</span>
            <span className="text-brand-navy">Copilot</span>
          </nav>

          <div className="mt-5 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div>
              <p className="eyebrow text-brand-flame">LLM SDK · catalog grounded</p>
              <h1 className="font-display mt-2 text-4xl font-black leading-[0.98] text-brand-navy sm:text-[2.9rem]">
                Your AI learning
                <br />
                counsellor.
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-slate">
                Ask anything about {stats.courses} programs, fees, batches or the AI stack. The copilot reads the live
                PostgreSQL catalog on every request — no stale brochure answers.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <Tag tone={isLive ? "green" : "flame"}>{isLive ? "Live model connected" : "Local catalog engine"}</Tag>
                <Tag tone="navy">{engine.model}</Tag>
                <Tag tone="slate">Postgres grounding</Tag>
              </div>

              <div className="mt-6 space-y-3">
                {[
                  {
                    title: "What it knows",
                    detail: "Every program's live fee, duration, level, batch date, syllabus module and placement rate.",
                  },
                  {
                    title: "What it will not do",
                    detail: "Invent discounts, promise salaries or recommend a program that is not in the catalog.",
                  },
                  {
                    title: "How it is wired",
                    detail:
                      "A Next.js route handler calls an OpenAI-compatible SDK, persists the thread to copilot_messages and falls back to a deterministic local engine if no key exists.",
                  },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-brand-navy/10 bg-brand-cream/60 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">{item.title}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-brand-slate">{item.detail}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl bg-brand-navy p-4 text-white">
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-lime">Prefer to talk?</p>
                <p className="font-display mt-1 text-lg font-extrabold">Admissions · Mon–Sat, 9:30–19:00</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <a href="tel:+918884162999" className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold hover:bg-brand-lime hover:text-brand-navy">
                    888 4162 999
                  </a>
                  <a href="tel:+918500647979" className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold hover:bg-brand-lime hover:text-brand-navy">
                    8500 64 7979
                  </a>
                  <a href="mailto:info@guideitsol.com" className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold hover:bg-brand-lime hover:text-brand-navy">
                    Email
                  </a>
                </div>
              </div>
            </div>

            <CopilotChat engineLabel={engine.label} isLive={isLive} />
          </div>
        </div>
      </section>

      <section className="container-x py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-brand-flame">Jump in directly</p>
            <h2 className="font-display mt-1 text-xl font-extrabold text-brand-navy">Popular programs the copilot suggests</h2>
          </div>
          <Link href="/courses" className="text-xs font-bold text-brand-navy underline decoration-brand-lime decoration-2 underline-offset-4">
            All {stats.courses} programs →
          </Link>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.slug}
              href={`/courses/${course.slug}`}
              className="card-hover flex items-center justify-between gap-3 rounded-xl border border-brand-navy/10 bg-white px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-bold text-brand-navy">{course.title}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-slate">
                  {course.durationWeeks} wks · ₹{course.feeInr.toLocaleString("en-IN")} · {course.level}
                </p>
              </div>
              <span className="text-brand-slate">→</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
