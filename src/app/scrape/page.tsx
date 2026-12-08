import Link from "next/link";
import { firecrawlStatusLabel, isFirecrawlConfigured } from "@/lib/firecrawl";
import { getMarketplaceMeta, getMarketplaceStats, getScrapeJobs } from "@/lib/marketplace";
import { getSourceFeeds } from "@/lib/data";
import { ScrapeConsole } from "@/components/explore/scrape-console";
import { ExploreNav, PartnerMark } from "@/components/explore/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Firecrawl scraping agents · GuideSoft",
  description:
    "Run Firecrawl scrape, map and search jobs, extract course data from any URL, and import the result straight into the Explore catalog.",
};

export default async function ScrapePage() {
  const [jobs, meta, stats, sources] = await Promise.all([
    getScrapeJobs(12),
    getMarketplaceMeta(),
    getMarketplaceStats(),
    getSourceFeeds(),
  ]);
  const configured = isFirecrawlConfigured();
  const engineLabel = firecrawlStatusLabel();

  return (
    <main>
      <ExploreNav active="Scrape console" />

      <section className="relative overflow-hidden bg-brand-navy py-9 text-white">
        <div className="navy-grid absolute inset-0" />
        <div className="absolute -right-16 top-0 h-56 w-56 rounded-full bg-brand-lime/10 blur-3xl" />
        <div className="container-x relative">
          <nav className="flex items-center gap-2 text-[11px] font-semibold text-white/45">
            <Link href="/" className="hover:text-brand-lime">Home</Link>
            <span>/</span>
            <Link href="/explore" className="hover:text-brand-lime">Explore</Link>
            <span>/</span>
            <span className="text-white/80">Scrape console</span>
          </nav>

          <div className="mt-3 grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow text-brand-lime">Firecrawl agents · scraping pipeline</p>
              <h1 className="font-display mt-2 text-3xl font-black leading-[0.98] sm:text-[2.9rem]">
                Scrape the web.
                <br />
                <span className="text-brand-lime">Update the catalog.</span>
              </h1>
              <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-white/65">
                This console speaks the Firecrawl v2 API — scrape, map and search — with an offline engine that renders
                HTML to markdown when no key is configured. Every run is stored in <code className="font-mono text-brand-lime">scrape_jobs</code>,
                and one click imports the extracted program into the Explore catalog.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["/v2/scrape", "/v2/map", "/v2/search", "markdown + links", "import to catalog"].map((item) => (
                  <span key={item} className="rounded-full border border-white/20 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-wider text-white/70">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { value: `${stats.jobs}`, label: "Scrape jobs", detail: "logged in Postgres" },
                { value: `${stats.scraped}`, label: "Imported", detail: "programs from scrape" },
                { value: `${(stats.scrapedChars / 1000).toFixed(1)}k`, label: "Chars parsed", detail: "markdown output" },
                { value: `${stats.credits}`, label: "Credits", detail: "Firecrawl usage" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2.5">
                  <p className="font-display text-xl font-extrabold text-brand-lime">{item.value}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-white/55">{item.label}</p>
                  <p className="text-[9px] text-white/35">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-7">
        <ScrapeConsole
          initialJobs={jobs}
          configured={configured}
          engineLabel={engineLabel}
          categories={meta.categories.map((category) => ({ slug: category.slug, name: category.name }))}
        />
      </section>

      <section className="border-y border-brand-navy/10 bg-[#f8fafc] py-9">
        <div className="container-x grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0056d2]">Sources we keep in sync</p>
            <h2 className="font-display mt-1 text-xl font-extrabold text-brand-navy">Monitored by the crawler agents</h2>
            <div className="mt-3 divide-y divide-brand-navy/10 rounded-xl border border-brand-navy/10 bg-white">
              {sources.map((source) => (
                <div key={source.slug} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-brand-navy">{source.name}</p>
                    <p className="truncate font-mono text-[9.5px] text-brand-slate">{source.url}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[9.5px] font-bold uppercase tracking-wider text-brand-slate">{source.cadence}</p>
                    <p className="text-[10px] text-brand-navy">{source.items} items</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="overflow-hidden rounded-2xl border border-brand-navy/15 bg-brand-navy text-white">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/45">firecrawl-call.ts</span>
                <span className="font-mono text-[9px] text-brand-lime">{configured ? "live key" : "keyless local"}</span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[10.5px] leading-relaxed text-white/70">
{`// environment: FIRECRAWL_API_KEY=fc-...
const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.FIRECRAWL_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    url: "https://www.coursera.org/learn/generative-ai-for-everyone",
    formats: ["markdown", "links"],
    onlyMainContent: true,
  }),
});

const { data } = await res.json();
// data.markdown → extract title, partner, skills, modules
// → insert into listings → /explore/programs/[slug]`}
              </pre>
            </div>

            <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
              <p className="font-display text-sm font-extrabold text-brand-navy">Partner logos in this catalog</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {meta.partners.map((partner) => (
                  <Link key={partner.slug} href={`/explore/partners/${partner.slug}`} className="flex items-center gap-1.5 rounded-full border border-brand-navy/10 bg-white px-2 py-1 text-[10px] font-semibold text-brand-navy hover:border-[#0056d2]">
                    <PartnerMark partner={partner} size="sm" />
                    {partner.name}
                  </Link>
                ))}
              </div>
              <p className="mt-3 rounded-lg bg-brand-cream px-3 py-2 text-[10.5px] leading-relaxed text-brand-slate">
                Add <code className="font-mono">FIRECRAWL_API_KEY</code> to the environment to route these jobs through the hosted
                Firecrawl API. Without a key the console uses the built-in headless-equivalent fetcher, so scraping,
                mapping and importing still work end to end.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link href="/agents" className="rounded-full bg-brand-navy px-3.5 py-2 text-[10.5px] font-bold text-brand-lime">
                  Agent console
                </Link>
                <Link href="/explore" className="rounded-full border border-brand-navy/20 px-3.5 py-2 text-[10.5px] font-bold text-brand-navy">
                  Explore catalog
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0056d2]">Sample output</p>
        <h2 className="font-display mt-1 text-xl font-extrabold text-brand-navy">What the agents return</h2>
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          {[
            {
              title: "Scrape → draft program",
              body: [
                "title: Foundations of AI Agents",
                "partner: deeplearning-ai",
                "skills: [AI Agents, RAG, LLM SDK]",
                "modules: 4 · lessons: 12",
                "→ import into listings",
              ],
            },
            {
              title: "Map → route inventory",
              body: [
                "https://www.coursera.org/learn/…",
                "https://www.coursera.org/specializations/…",
                "https://www.coursera.org/professional-certificates/…",
                "12 course-like routes kept",
              ],
            },
            {
              title: "Search → discovery",
              body: [
                "query: coursera ai agents course",
                "top result scored by +filter",
                "links returned as markdown",
                "→ pipeline trigger for import",
              ],
            },
          ].map((card) => (
            <div key={card.title} className="rounded-xl border border-brand-navy/10 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0056d2]">{card.title}</p>
              <pre className="mt-2 whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-brand-slate">
                {card.body.join("\n")}
              </pre>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
