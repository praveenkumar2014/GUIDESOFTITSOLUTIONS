"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Course, Track } from "@/db/schema";
import { CourseCard, Tag } from "@/components/ui";

const levels = ["all", "Beginner friendly", "Beginner to Intermediate", "Intermediate", "Advanced", "Any"];
const modes = ["all", "Online", "Classroom"];

export function CourseExplorer({
  initialCourses,
  tracks,
  initialTrack = "all",
  initialQuery = "",
}: {
  initialCourses: Course[];
  tracks: Track[];
  initialTrack?: string;
  initialQuery?: string;
}) {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [track, setTrack] = useState(initialTrack);
  const [level, setLevel] = useState("all");
  const [mode, setMode] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstLoad = useRef(true);

  const trackName = useCallback(
    (slug: string) => tracks.find((item) => item.slug === slug)?.name ?? slug,
    [tracks],
  );

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      // The server already rendered the default catalog, so skip the first fetch
      // unless the page was opened with a preset filter in the URL.
      if (!initialQuery && initialTrack === "all") return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (track !== "all") params.set("track", track);
        if (level !== "all") params.set("level", level);
        if (mode !== "all") params.set("mode", mode);
        if (query.trim()) params.set("q", query.trim());
        const response = await fetch(`/api/courses?${params.toString()}`, { signal: controller.signal });
        const data = (await response.json()) as { ok: boolean; courses?: Course[]; error?: string };
        if (!data.ok || !data.courses) throw new Error(data.error ?? "Could not load courses");
        setCourses(data.courses);
        const nextUrl = `/courses${params.toString() ? `?${params.toString()}` : ""}`;
        window.history.replaceState(null, "", nextUrl);
      } catch (err) {
        if ((err as Error).name !== "AbortError") setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }, 260);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, level, mode, query]);

  const fees = useMemo(() => {
    if (!courses.length) return null;
    return {
      min: Math.min(...courses.map((course) => course.feeInr)),
      max: Math.max(...courses.map((course) => course.feeInr)),
    };
  }, [courses]);

  const activeFilters = [track !== "all", level !== "all", mode !== "all", query.trim().length > 0].filter(Boolean).length;

  return (
    <div>
      <div className="rounded-2xl border border-brand-navy/10 bg-white p-4 shadow-[0_16px_40px_-40px_rgba(11,31,56,0.6)] sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-slate">
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="9" r="6" />
                <path d="M14 14l4 4" />
              </svg>
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search AI agents, SAP, Playwright, Flutter, CI/CD…"
              className="w-full rounded-full border border-brand-navy/15 bg-brand-cream/60 py-2.5 pl-10 pr-4 text-sm text-brand-navy outline-none transition placeholder:text-brand-slate/70 focus:border-brand-navy/40 focus:bg-white"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="rounded-full border border-brand-navy/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-brand-navy outline-none focus:border-brand-navy/40"
            >
              {levels.map((item) => (
                <option key={item} value={item}>
                  {item === "all" ? "All levels" : item}
                </option>
              ))}
            </select>
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value)}
              className="rounded-full border border-brand-navy/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-brand-navy outline-none focus:border-brand-navy/40"
            >
              {modes.map((item) => (
                <option key={item} value={item}>
                  {item === "all" ? "Any mode" : item}
                </option>
              ))}
            </select>
            {activeFilters > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTrack("all");
                  setLevel("all");
                  setMode("all");
                  setQuery("");
                }}
                className="rounded-full bg-brand-navy/[0.06] px-3 py-2.5 text-xs font-semibold text-brand-navy transition hover:bg-brand-navy/10"
              >
                Clear ({activeFilters})
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setTrack("all")}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
              track === "all" ? "bg-brand-navy text-brand-lime" : "bg-brand-cream text-brand-navy/70 hover:bg-brand-navy/10"
            }`}
          >
            All tracks
          </button>
          {tracks.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setTrack(item.slug)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                track === item.slug ? "bg-brand-navy text-brand-lime" : "bg-brand-cream text-brand-navy/70 hover:bg-brand-navy/10"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-brand-slate">
          {loading ? "Querying catalog…" : `${courses.length} program${courses.length === 1 ? "" : "s"} found`}
          {fees && !loading && (
            <span className="ml-2 text-brand-slate/70">
              ₹{fees.min.toLocaleString("en-IN")} – ₹{fees.max.toLocaleString("en-IN")}
            </span>
          )}
        </p>
        <div className="flex items-center gap-2">
          {loading && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-flame" />}
          <Tag tone="slate">Live catalog · PostgreSQL</Tag>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-brand-flame/30 bg-brand-flame/[0.06] px-4 py-3 text-sm text-brand-flame">
          {error}
        </div>
      )}

      <div className={`mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
        {courses.map((course) => (
          <CourseCard key={course.slug} course={course} trackName={trackName(course.trackSlug)} />
        ))}
      </div>

      {!loading && courses.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-brand-navy/20 bg-white px-6 py-12 text-center">
          <p className="font-display text-lg font-extrabold text-brand-navy">No program matches that search yet.</p>
          <p className="mt-1 text-sm text-brand-slate">
            Try &quot;AI&quot;, &quot;QA&quot;, &quot;SAP&quot; or ask the copilot for a recommendation.
          </p>
          <Link
            href="/copilot"
            className="mt-4 inline-block rounded-full bg-brand-navy px-5 py-2.5 text-xs font-bold text-brand-lime"
          >
            Ask the AI copilot
          </Link>
        </div>
      )}
    </div>
  );
}
