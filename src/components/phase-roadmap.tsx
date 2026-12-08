"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { SectionHeading, Tag } from "@/components/ui";

type PhaseStatus = "shipped" | "in-progress" | "next" | "planned";

type Phase = {
  id: string;
  name: string;
  window: string;
  status: PhaseStatus;
  headline: string;
  detail: string;
  deliverables: string[];
  metric: { value: number; suffix?: string; label: string };
  href: string;
  cta: string;
};

export const phases: Phase[] = [
  {
    id: "phase-01",
    name: "Phase 01",
    window: "Shipped",
    status: "shipped",
    headline: "Catalog, copilot & live ops",
    detail:
      "The foundation is live: a PostgreSQL-backed program catalog, an LLM copilot grounded in that catalog, browser-agent runs and CI/CD pipelines with real stage logs.",
    deliverables: ["Program catalog + seed data", "Catalog-grounded Copilot", "Agent + pipeline consoles", "Explore marketplace"],
    metric: { value: 26, label: "live programs" },
    href: "/courses",
    cta: "See the catalog",
  },
  {
    id: "phase-02",
    name: "Phase 02",
    window: "In progress",
    status: "in-progress",
    headline: "Motion system & responsive refresh",
    detail:
      "Framer Motion enters the design system: staggered reveals, count-up stats, scroll-linked rails and a phase roadmap — all throttled for reduced-motion users and reflowed from 320px upward.",
    deliverables: ["Framer Motion component kit", "Scroll progress + count-ups", "Mobile-first section reflow", "Reduced-motion support"],
    metric: { value: 100, suffix: "%", label: "motion-safe coverage" },
    href: "/explore",
    cta: "Explore programs",
  },
  {
    id: "phase-03",
    name: "Phase 03",
    window: "Next up",
    status: "next",
    headline: "Learner accounts & batch calendars",
    detail:
      "Authentication, per-learner dashboards and a batch calendar. Enrollment moves from a lead form to a real seat: waitlists, reminders and attendance tracked per cohort.",
    deliverables: ["Email + OAuth sign-in", "Learner dashboard", "Batch calendar & reminders", "Attendance tracking"],
    metric: { value: 3, label: "cohorts per month" },
    href: "/dashboard",
    cta: "Open ops dashboard",
  },
  {
    id: "phase-04",
    name: "Phase 04",
    window: "Next up",
    status: "next",
    headline: "Curriculum change detection",
    detail:
      "Browser agents move from manual runs to scheduled crawls. When a vendor doc changes, the platform diffs the syllabus, proposes module updates and opens a review task instead of silently drifting.",
    deliverables: ["Cron-scheduled crawls", "Syllabus diff engine", "Review queue with approvals", "Source health scoring"],
    metric: { value: 599, label: "source items monitored" },
    href: "/scrape",
    cta: "Run a scrape now",
  },
  {
    id: "phase-05",
    name: "Phase 05",
    window: "Planned",
    status: "planned",
    headline: "Placement intelligence",
    detail:
      "Mock-interview scoring, resume-to-role matching and partner requirement ingestion, so the placement cell starts every learner from a measured baseline rather than a guess.",
    deliverables: ["Interview scoring rubric", "Resume ↔ role matcher", "Partner requirement feeds", "Placement funnel analytics"],
    metric: { value: 96, suffix: "%", label: "target placement rate" },
    href: "/agents",
    cta: "See the agents",
  },
];

const statusStyles: Record<PhaseStatus, { tag: string; dot: string; ring: string; label: string }> = {
  shipped: {
    tag: "bg-emerald-400/15 text-emerald-300",
    dot: "bg-emerald-400",
    ring: "border-emerald-400/40",
    label: "Shipped",
  },
  "in-progress": {
    tag: "bg-brand-lime/15 text-brand-lime",
    dot: "bg-brand-lime",
    ring: "border-brand-lime/50",
    label: "In progress",
  },
  next: {
    tag: "bg-sky-400/15 text-sky-300",
    dot: "bg-sky-400",
    ring: "border-white/15",
    label: "Next up",
  },
  planned: {
    tag: "bg-white/10 text-white/55",
    dot: "bg-white/40",
    ring: "border-white/10",
    label: "Planned",
  },
};

function PhaseCard({ phase, index }: { phase: Phase; index: number }) {
  const [open, setOpen] = useState(index === 1);
  const reduced = useReducedMotion();
  const style = statusStyles[phase.status];

  return (
    <StaggerItem className="relative">
      <div
        className={`relative overflow-hidden rounded-2xl border bg-white/[0.04] p-4 backdrop-blur-sm transition-colors sm:p-5 ${style.ring} ${
          open ? "bg-white/[0.07]" : ""
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex w-full items-start justify-between gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
                {phase.name}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${style.tag}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${style.dot} ${phase.status === "in-progress" ? "live-dot" : ""}`} />
                {style.label}
              </span>
            </div>
            <h3 className="font-display mt-2 text-base font-extrabold leading-tight text-white sm:text-lg">
              {phase.headline}
            </h3>
          </div>
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ duration: 0.25 }}
            className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 text-sm font-bold text-white/70"
            aria-hidden
          >
            +
          </motion.span>
        </button>

        <motion.div
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 0.61, 0.36, 1] }}
          className="overflow-hidden"
        >
          <p className="pt-3 text-xs leading-relaxed text-white/60">{phase.detail}</p>
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {phase.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2 text-[11.5px] font-semibold text-white/75">
                <span className="mt-[3px] h-1 w-1 shrink-0 rounded-full bg-brand-lime" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
            <p className="font-display text-lg font-extrabold text-brand-lime">
              <CountUp to={phase.metric.value} suffix={phase.metric.suffix ?? ""} />
              <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                {phase.metric.label}
              </span>
            </p>
            <Link
              href={phase.href}
              className="text-[11px] font-bold text-brand-lime underline decoration-brand-lime/40 underline-offset-4"
            >
              {phase.cta} →
            </Link>
          </div>
        </motion.div>
      </div>
    </StaggerItem>
  );
}

export function PhaseRoadmap() {
  const reduced = useReducedMotion();
  return (
    <section id="roadmap" className="relative overflow-hidden bg-brand-navy py-16 text-white sm:py-20">
      <div className="navy-grid absolute inset-0" />
      <div className="absolute -left-24 top-16 h-64 w-64 rounded-full bg-brand-lime/10 blur-3xl" />
      <div className="absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-brand-flame/10 blur-3xl" />

      <div className="container-x relative">
        <SectionHeading
          theme="light"
          eyebrow="Roadmap · next phases"
          title={
            <>
              What ships next,
              <br />
              phase by <span className="text-brand-lime">phase.</span>
            </>
          }
          description="Every phase below is scoped against the running platform — no redesigns, just the next layer of the same system. Tap a phase to open its deliverables."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone="lime">5 phases</Tag>
              <Tag tone="white">1 shipped</Tag>
            </div>
          }
        />

        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Stagger className="contents" step={0.08}>
            {phases.map((phase, index) => (
              <PhaseCard key={phase.id} phase={phase} index={index} />
            ))}
          </Stagger>

          <StaggerItem className="relative hidden lg:block">
            <motion.div
              initial={reduced ? false : { opacity: 0, scale: 0.96 }}
              whileInView={reduced ? undefined : { opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5 }}
              className="flex h-full flex-col justify-between rounded-2xl border border-dashed border-brand-lime/30 bg-gradient-to-br from-brand-lime/[0.12] to-transparent p-5"
            >
              <div>
                <Tag tone="lime">Phase 06 · open</Tag>
                <h3 className="font-display mt-3 text-lg font-extrabold leading-tight text-white">
                  What should we build after placement intelligence?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/60">
                  Corporate LMS tenancy, regional-language cohorts and an alumni referral engine are all on the
                  shortlist — tell the copilot which one matters most to you.
                </p>
              </div>
              <Link
                href="/copilot"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-lime px-4 py-2 text-[11.5px] font-bold text-brand-navy transition hover:bg-white"
              >
                Vote with the copilot
                <span aria-hidden>→</span>
              </Link>
            </motion.div>
          </StaggerItem>
        </div>

        <Reveal delay={0.1}>
          <div className="mt-6 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-3">
            {[
              { label: "Phases shipped", value: 1, suffix: " / 5", detail: "motion refresh lands in phase 02" },
              { label: "Deliverables tracked", value: 20, detail: "each with an owner and an exit metric" },
              { label: "Uptime target", value: 99, suffix: ".9%", detail: "catalog + copilot + consoles" },
            ].map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-3 sm:block">
                <p className="font-display text-2xl font-extrabold text-brand-lime">
                  <CountUp to={item.value} suffix={item.suffix ?? ""} />
                </p>
                <div className="text-right sm:mt-1 sm:text-left">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/70">{item.label}</p>
                  <p className="text-[10.5px] text-white/40">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
