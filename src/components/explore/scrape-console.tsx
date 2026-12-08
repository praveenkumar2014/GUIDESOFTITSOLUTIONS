"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ScrapeJob } from "@/db/schema";

type JobView = Omit<ScrapeJob, "createdAt"> & { createdAt: string | Date };

type Draft = {
  title: string;
  slug: string;
  categorySlug: string;
  partnerSlug: string;
  level: string;
  skills: string[];
  summary: string;
  modules: { title: string; lessons: string[] }[];
};

type Outcome = {
  engine: "firecrawl" | "local";
  mode: string;
  url: string | null;
  query: string | null;
  status: string;
  title: string | null;
  markdown: string;
  links: { url: string; title?: string | null }[];
  credits: number;
  durationMs: number;
  note: string;
};

const presets = [
  { label: "Coursera · AI", action: "scrape", url: "https://www.coursera.org/learn/generative-ai-for-everyone" },
  { label: "Coursera · Data", action: "scrape", url: "https://www.coursera.org/specializations/data-science-python" },
  { label: "Map coursera.org", action: "map", url: "https://www.coursera.org" },
  { label: "Search AI agents", action: "search", query: "coursera ai agents course" },
];

const actions = [
  { id: "scrape", label: "Scrape", hint: "/v2/scrape · markdown + links" },
  { id: "map", label: "Map", hint: "/v2/map · URL graph" },
  { id: "search", label: "Search", hint: "/v2/search · web results" },
];

export function ScrapeConsole({
  initialJobs,
  configured,
  engineLabel,
  categories,
}: {
  initialJobs: JobView[];
  configured: boolean;
  engineLabel: string;
  categories: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const [action, setAction] = useState("scrape");
  const [url, setUrl] = useState("https://www.coursera.org/learn/generative-ai-for-everyone");
  const [query, setQuery] = useState("coursera ai agents course");
  const [categorySlug, setCategorySlug] = useState("ai");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [shortlist, setShortlist] = useState<{ url: string; title: string | null }[]>([]);
  const [jobs, setJobs] = useState<JobView[]>(initialJobs);
  const [imported, setImported] = useState<{ slug: string; title: string } | null>(null);

  async function run(nextAction: string) {
    setPending(true);
    setError(null);
    setImported(null);
    setDraft(null);
    setShortlist([]);
    setOutcome(null);
    try {
      const response = await fetch("/api/firecrawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: nextAction,
          url: action === "search" ? undefined : url,
          query: action === "search" ? query : undefined,
          categorySlug,
          limit: 40,
        }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        engine?: string;
        outcome?: Outcome;
        draft?: Draft | null;
        shortlist?: { url: string; title: string | null }[];
        job?: JobView;
        listing?: { slug: string; title: string };
        error?: string;
      };
      if (!data.ok) throw new Error(data.error ?? "Scrape failed");
      if (data.outcome) setOutcome(data.outcome);
      if (data.draft) setDraft(data.draft);
      if (data.shortlist) setShortlist(data.shortlist);
      if (data.job) setJobs((prev) => [data.job!, ...prev].slice(0, 12));
      if (data.listing) setImported(data.listing);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-2xl border border-brand-navy/10 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-display text-base font-extrabold text-brand-navy">Firecrawl agent console</p>
            <p className="text-[11px] text-brand-slate">
              Scrape a course page, map a site, or search the web — then import the result into Explore.
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wider ${
              configured ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
            }`}
          >
            {configured ? "API key live" : "local engine"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1.5">
          {actions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setAction(item.id)}
              className={`rounded-lg border px-2 py-2 text-center transition ${
                action === item.id
                  ? "border-brand-navy bg-brand-navy text-white"
                  : "border-brand-navy/15 bg-white text-brand-navy hover:border-brand-navy/40"
              }`}
            >
              <span className="block text-[11.5px] font-bold">{item.label}</span>
              <span className={`block font-mono text-[8.5px] ${action === item.id ? "text-white/50" : "text-brand-slate"}`}>
                {item.hint}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2.5">
          {action === "search" ? (
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Search query</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="w-full rounded-lg border border-brand-navy/15 bg-brand-cream/50 px-3 py-2 text-sm outline-none focus:border-brand-navy/50"
              />
            </label>
          ) : (
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Target URL</span>
              <input
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                className="w-full rounded-lg border border-brand-navy/15 bg-brand-cream/50 px-3 py-2 font-mono text-[11.5px] outline-none focus:border-brand-navy/50"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Import category</span>
            <select
              value={categorySlug}
              onChange={(event) => setCategorySlug(event.target.value)}
              className="w-full rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm outline-none focus:border-brand-navy/50"
            >
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setAction(preset.action);
                  if (preset.url) setUrl(preset.url);
                  if (preset.query) setQuery(preset.query);
                }}
                className="rounded-full bg-brand-cream px-2.5 py-1 text-[10px] font-semibold text-brand-navy/70 transition hover:bg-brand-navy hover:text-brand-lime"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => run(action)}
            disabled={pending}
            className="w-full rounded-full bg-[#0056d2] px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-navy disabled:opacity-60"
          >
            {pending ? "Running Firecrawl agent…" : `▶ Run ${action}`}
          </button>

          {error && <p className="rounded-lg bg-brand-flame/10 px-3 py-2 text-[11px] font-semibold text-brand-flame">{error}</p>}
          {engineLabel && (
            <p className="font-mono text-[9.5px] leading-relaxed text-brand-slate">{engineLabel}</p>
          )}
        </div>

        {outcome && (
          <div className="mt-4 rounded-xl border border-brand-navy/10 bg-brand-cream/60 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-navy">
                {outcome.mode} · {outcome.engine} engine
              </p>
              <span className="font-mono text-[9px] text-brand-slate">
                {outcome.credits} credit · {outcome.durationMs}ms · {outcome.markdown.length.toLocaleString()} chars
              </span>
            </div>
            <p className="mt-1 text-[10.5px] text-brand-slate">{outcome.note}</p>

            {draft && (
              <div className="mt-2 rounded-lg border border-brand-navy/10 bg-white p-2.5">
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#0056d2]">Extracted draft</p>
                <p className="mt-0.5 text-[12px] font-bold text-brand-navy">{draft.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[10.5px] text-brand-slate">{draft.summary}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {draft.skills.map((skill) => (
                    <span key={skill} className="rounded bg-brand-lime/40 px-1.5 py-0.5 text-[9px] font-semibold text-brand-navy">
                      {skill}
                    </span>
                  ))}
                  <span className="rounded bg-brand-cream px-1.5 py-0.5 text-[9px] font-semibold text-brand-slate">
                    {draft.modules.length} modules
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => run("import")}
                  disabled={pending}
                  className="mt-2 w-full rounded-full bg-brand-lime px-3 py-2 text-[11px] font-bold text-brand-navy transition hover:bg-brand-navy hover:text-brand-lime disabled:opacity-60"
                >
                  {pending ? "Importing…" : "＋ Import into Explore catalog"}
                </button>
              </div>
            )}

            {imported && (
              <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5">
                <p className="text-[11px] font-bold text-emerald-800">Imported “{imported.title}”</p>
                <Link href={`/explore/programs/${imported.slug}`} className="text-[10.5px] font-bold text-emerald-700 underline underline-offset-2">
                  Open the new program page →
                </Link>
              </div>
            )}

            {shortlist.length > 0 && (
              <div className="mt-2">
                <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">Course-like routes</p>
                <ul className="mt-1 max-h-32 space-y-0.5 overflow-y-auto">
                  {shortlist.map((link) => (
                    <li key={link.url} className="truncate font-mono text-[9.5px] text-brand-navy/70">
                      {link.url.replace(/^https?:\/\//, "")}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="overflow-hidden rounded-2xl border border-brand-navy/20 bg-brand-navy text-white">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-white/45">
              {outcome ? `${outcome.mode} output` : "markdown preview"}
            </span>
            <span className="font-mono text-[9px] text-brand-lime">
              {outcome ? `${outcome.links.length} links` : "waiting for a run"}
            </span>
          </div>
          <pre className="terminal-scroll max-h-[420px] overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-[10.5px] leading-relaxed text-white/70">
{outcome?.markdown
  ? outcome.markdown.slice(0, 5000)
  : `# GuideSoft Explore · scrape console

Run a Firecrawl action to see clean markdown here.

- scrape → markdown + links for one page, then import it
- map → every course-like route on a domain
- search → web results ranked by relevance

${engineLabel}`}
          </pre>
        </div>

        <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-extrabold text-brand-navy">Scrape history</p>
            <span className="font-mono text-[9px] uppercase tracking-wider text-brand-slate">scrape_jobs</span>
          </div>
          <div className="mt-2 divide-y divide-brand-navy/10">
            {jobs.slice(0, 7).map((job) => (
              <div key={job.id} className="flex items-start justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="truncate text-[11.5px] font-semibold text-brand-navy">
                    {job.title ?? job.url ?? job.query ?? job.mode}
                  </p>
                  <p className="truncate font-mono text-[9px] text-brand-slate">
                    {job.mode} · {job.engine} · {job.credits} credit · {job.markdownChars.toLocaleString()} chars
                  </p>
                </div>
                {job.listingSlug ? (
                  <Link href={`/explore/programs/${job.listingSlug}`} className="shrink-0 rounded-full bg-brand-lime/50 px-2 py-0.5 text-[9px] font-bold text-brand-navy">
                    imported
                  </Link>
                ) : (
                  <span className="shrink-0 rounded-full bg-brand-cream px-2 py-0.5 text-[9px] font-bold capitalize text-brand-slate">
                    {job.status}
                  </span>
                )}
              </div>
            ))}
            {jobs.length === 0 && <p className="py-4 text-[11px] text-brand-slate">No scrape jobs yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
