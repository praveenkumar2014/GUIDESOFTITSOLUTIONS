import Link from "next/link";
import type { ReactNode } from "react";
import type { Course } from "@/db/schema";
import type { TechTile } from "@/lib/tech-stack";

const tones: Record<string, string> = {
  lime: "bg-brand-lime text-brand-navy",
  navy: "bg-brand-navy text-brand-lime",
  flame: "bg-brand-flame/10 text-brand-flame",
  green: "bg-emerald-100 text-emerald-700",
  red: "bg-rose-100 text-rose-700",
  amber: "bg-amber-100 text-amber-800",
  slate: "bg-brand-navy/[0.06] text-brand-slate",
  white: "bg-white/10 text-white",
};

export function Tag({
  children,
  tone = "slate",
  className = "",
}: {
  children: ReactNode;
  tone?: keyof typeof tones | string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
        tones[tone] ?? tones.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const map: Record<string, { label: string; dot: string; cls: string }> = {
    success: { label: "Passed", dot: "bg-emerald-500", cls: "border-emerald-200 bg-emerald-50 text-emerald-700" },
    failed: { label: "Failed", dot: "bg-rose-500", cls: "border-rose-200 bg-rose-50 text-rose-700" },
    skipped: { label: "Skipped", dot: "bg-slate-400", cls: "border-slate-200 bg-slate-50 text-slate-500" },
    online: { label: "Online", dot: "bg-emerald-500", cls: "border-emerald-200 bg-emerald-50 text-emerald-700" },
    training: { label: "Training", dot: "bg-amber-500", cls: "border-amber-200 bg-amber-50 text-amber-700" },
    healthy: { label: "Healthy", dot: "bg-emerald-500", cls: "border-emerald-200 bg-emerald-50 text-emerald-700" },
    running: { label: "Running", dot: "bg-sky-500", cls: "border-sky-200 bg-sky-50 text-sky-700" },
    new: { label: "New lead", dot: "bg-brand-flame", cls: "border-brand-flame/20 bg-brand-flame/[0.07] text-brand-flame" },
    contacted: { label: "Contacted", dot: "bg-amber-500", cls: "border-amber-200 bg-amber-50 text-amber-700" },
    enrolled: { label: "Enrolled", dot: "bg-emerald-500", cls: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  };
  const item = map[normalized] ?? {
    label: status,
    dot: "bg-brand-slate",
    cls: "border-brand-navy/15 bg-white text-brand-slate",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${item.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
      {item.label}
    </span>
  );
}

export function MonogramTile({ tile, size = "md" }: { tile: TechTile; size?: "sm" | "md" }) {
  return (
    <div
      className={`tile-lift flex flex-col items-center justify-center gap-1 rounded-lg bg-white shadow-[0_2px_10px_-6px_rgba(11,31,56,0.5)] ${
        size === "sm" ? "aspect-square p-1" : "aspect-square p-1.5"
      }`}
      title={tile.label}
    >
      <span
        className={`grid place-items-center rounded-[7px] font-display font-black leading-none ${
          size === "sm" ? "h-7 w-7 text-[11px]" : "h-8 w-8 text-xs sm:h-9 sm:w-9 sm:text-sm"
        }`}
        style={{ backgroundColor: tile.bg, color: tile.fg }}
      >
        {tile.mono}
      </span>
      <span className="w-full truncate text-center text-[7px] font-bold uppercase tracking-[0.02em] text-brand-navy/70 sm:text-[8px]">
        {tile.label}
      </span>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  theme = "dark",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  theme?: "dark" | "light";
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className={`eyebrow ${theme === "dark" ? "text-brand-flame" : "text-brand-lime"}`}>{eyebrow}</p>
        <h2
          className={`font-display mt-2 text-3xl font-extrabold leading-[1.05] sm:text-4xl ${
            theme === "dark" ? "text-brand-navy" : "text-white"
          }`}
        >
          {title}
        </h2>
        {description && (
          <p className={`mt-3 text-sm leading-relaxed ${theme === "dark" ? "text-brand-slate" : "text-white/65"}`}>
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function CourseCard({ course, trackName }: { course: Course; trackName?: string }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="card-hover group flex h-full flex-col rounded-2xl border border-brand-navy/10 bg-white p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full bg-brand-navy/[0.05] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-slate">
          {trackName ?? course.trackSlug}
        </span>
        {course.badge ? <Tag tone="flame">{course.badge}</Tag> : null}
      </div>
      <h3 className="font-display mt-3 text-[1.15rem] font-extrabold leading-snug text-brand-navy group-hover:text-brand-flame">
        {course.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-brand-slate">{course.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {course.skills.slice(0, 4).map((skill) => (
          <span key={skill} className="rounded-md bg-brand-cream px-2 py-1 text-[10px] font-semibold text-brand-navy/70">
            {skill}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-end justify-between gap-2 border-t border-dashed border-brand-navy/10 pt-4">
        <div>
          <p className="font-display text-lg font-extrabold text-brand-navy">₹{course.feeInr.toLocaleString("en-IN")}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-slate">
            {course.durationWeeks} weeks · {course.hours} hrs · {course.level}
          </p>
        </div>
        <div className="text-right">
          <p className="flex items-center justify-end gap-1 text-xs font-bold text-brand-navy">
            <span className="text-brand-flame">★</span>
            {(course.rating / 10).toFixed(1)}
          </p>
          <p className="text-[10px] font-semibold text-emerald-600">{course.placementRate}% placed</p>
        </div>
      </div>
    </Link>
  );
}

export function StatBlock({
  value,
  label,
  detail,
  dark = false,
}: {
  value: string;
  label: string;
  detail?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        dark ? "border-white/12 bg-white/[0.04]" : "border-brand-navy/10 bg-white"
      }`}
    >
      <p className={`font-display text-2xl font-extrabold tracking-tight sm:text-3xl ${dark ? "text-brand-lime" : "text-brand-navy"}`}>
        {value}
      </p>
      <p className={`mt-1 text-[11px] font-bold uppercase tracking-[0.12em] ${dark ? "text-white/70" : "text-brand-slate"}`}>
        {label}
      </p>
      {detail && <p className={`mt-1 text-[11px] ${dark ? "text-white/45" : "text-brand-slate/80"}`}>{detail}</p>}
    </div>
  );
}

export function ArrowLink({ href, children, theme = "dark" }: { href: string; children: ReactNode; theme?: "dark" | "light" }) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[13px] font-bold transition ${
        theme === "dark"
          ? "border-brand-navy/20 text-brand-navy hover:border-brand-navy hover:bg-brand-navy hover:text-brand-lime"
          : "border-white/25 text-white hover:border-brand-lime hover:bg-brand-lime hover:text-brand-navy"
      }`}
    >
      {children}
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 10h11M11 5l5 5-5 5" />
      </svg>
    </Link>
  );
}
