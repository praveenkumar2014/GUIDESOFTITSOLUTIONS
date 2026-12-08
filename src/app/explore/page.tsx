import Link from "next/link";
import { getListings, getMarketplaceMeta, getMarketplaceStats } from "@/lib/marketplace";
import { CategoryTile, ExploreNav, ExploreShell, PartnerMark, ProgramCard, Stars } from "@/components/explore/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explore · GuideSoft course marketplace",
  description:
    "A Coursera-style marketplace: courses, specializations, professional certificates and degrees from universities and companies — kept current by Firecrawl scraping agents.",
};

const why = [
  {
    title: "Learn from real practitioners",
    detail: "Every program is mapped to a GuideSoft trainer and a working project, not just video lectures.",
    icon: "◈",
  },
  {
    title: "Shareable certificates",
    detail: "Finish a program, get a verifiable certificate you can add to LinkedIn and your resume.",
    icon: "▤",
  },
  {
    title: "Degree and career paths",
    detail: "Stack certificates into a specialisation, then continue with our placement-track bootcamps.",
    icon: "↗",
  },
  {
    title: "Fresh, scraped catalog",
    detail: "Firecrawl agents refresh partner syllabi and import new programs, so listings stay current.",
    icon: "◎",
  },
];

export default async function ExplorePage() {
  const [all, featured, popular, certificates, aiPrograms, meta, stats] = await Promise.all([
    getListings(),
    getListings({ featuredOnly: true, limit: 8 }),
    getListings({ sort: "popular", limit: 12 }),
    getListings({ kind: "professional-certificate", limit: 3 }),
    getListings({ category: "ai", limit: 4 }),
    getMarketplaceMeta(),
    getMarketplaceStats(),
  ]);

  const partnerMap = new Map(meta.partners.map((partner) => [partner.slug, partner]));
  const categoryMap = new Map(meta.categories.map((category) => [category.slug, category]));
  const categoryCounts = new Map<string, number>();
  for (const listing of all) {
    categoryCounts.set(listing.categorySlug, (categoryCounts.get(listing.categorySlug) ?? 0) + 1);
  }
  const totalHours = all.reduce((sum, listing) => sum + listing.durationHours, 0);

  return (
    <main>
      <ExploreNav active="Explore home" />

      <section className="relative overflow-hidden bg-[#f6f9ff]">
        <div className="absolute inset-y-0 right-0 hidden w-[46%] bg-[#0056d2] lg:block">
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(#c9fa4b 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
          <div className="relative flex h-full flex-col justify-center px-10 text-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-lime">Catalog intelligence</p>
            <p className="font-display mt-2 text-2xl font-extrabold leading-tight">
              {stats.listings} programs.
              <br />
              {stats.partners} partners.
              <br />
              {stats.categories} categories.
            </p>
            <div className="mt-5 space-y-2">
              {[
                { label: "Firecrawl scrape jobs", value: `${stats.jobs}` },
                { label: "Pages converted to markdown", value: `${(stats.scrapedChars / 1000).toFixed(1)}k chars` },
                { label: "Credits consumed", value: `${stats.credits}` },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3 border-b border-white/15 pb-1.5 text-[11px]">
                  <span className="text-white/70">{item.label}</span>
                  <span className="font-mono font-bold text-brand-lime">{item.value}</span>
                </div>
              ))}
            </div>
            <Link
              href="/scrape"
              className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-brand-lime px-4 py-2 text-[11.5px] font-bold text-brand-navy transition hover:bg-white"
            >
              Open the Firecrawl console →
            </Link>
          </div>
        </div>

        <div className="container-x relative py-10 lg:py-16">
          <div className="max-w-xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0056d2]">GuideSoft Explore</p>
            <h1 className="font-display mt-2 text-[2.6rem] font-black leading-[0.95] tracking-tight text-brand-navy sm:text-[3.2rem]">
              Learn without limits.
            </h1>
            <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-brand-slate">
              Build skills with courses, certificates and specializations from universities and companies — then learn
              the same stack hands-on with GuideSoft trainers and placement support.
            </p>

            <form action="/explore/catalog" method="get" className="mt-5 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-slate">
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="9" cy="9" r="6" />
                    <path d="M14 14l4 4" />
                  </svg>
                </span>
                <input
                  name="q"
                  placeholder="Search AI agents, data science, cloud, SAP…"
                  className="w-full rounded-lg border border-brand-navy/20 bg-white py-3 pl-10 pr-3 text-[13px] outline-none focus:border-[#0056d2]"
                />
              </div>
              <button type="submit" className="rounded-lg bg-[#0056d2] px-5 py-3 text-[13px] font-bold text-white transition hover:bg-brand-navy">
                Search catalog
              </button>
            </form>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {["AI Agents", "Python", "Data Science", "Cloud", "UX Design", "SAP"].map((chip) => (
                <Link
                  key={chip}
                  href={`/explore/catalog?q=${encodeURIComponent(chip)}`}
                  className="rounded-full border border-brand-navy/15 bg-white px-3 py-1.5 text-[11px] font-semibold text-brand-navy transition hover:border-[#0056d2] hover:text-[#0056d2]"
                >
                  {chip}
                </Link>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-brand-slate">
              <span>{(stats.learners / 1_000_000).toFixed(1)}M learners reached</span>
              <span className="h-3 w-px bg-brand-navy/15" />
              <span>{stats.partners} university &amp; industry partners</span>
              <span className="h-3 w-px bg-brand-navy/15" />
              <span>{totalHours.toLocaleString("en-IN")} learning hours</span>
            </div>
          </div>
        </div>
      </section>

      <div className="border-y border-brand-navy/10 bg-white">
        <div className="container-x flex items-center gap-4 overflow-x-auto py-3">
          <span className="shrink-0 text-[9.5px] font-bold uppercase tracking-[0.14em] text-brand-slate">
            Learn from
          </span>
          <div className="flex items-center gap-5">
            {meta.partners.slice(0, 12).map((partner) => (
              <Link
                key={partner.slug}
                href={`/explore/partners/${partner.slug}`}
                className="flex shrink-0 items-center gap-2 opacity-80 transition hover:opacity-100"
              >
                <PartnerMark partner={partner} size="sm" />
                <span className="text-[11px] font-bold text-brand-navy">{partner.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <ExploreShell
        eyebrow="Browse by subject"
        title="Explore our categories"
        description="Twelve subject areas mapped from the Coursera catalog structure, with GuideSoft placement tracks layered on top."
        action={
          <Link href="/explore/catalog" className="text-[12px] font-bold text-[#0056d2] underline underline-offset-4">
            View all {stats.listings} programs →
          </Link>
        }
      >
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {meta.categories.map((category) => (
            <CategoryTile key={category.slug} category={category} count={categoryCounts.get(category.slug) ?? 0} />
          ))}
        </div>
      </ExploreShell>

      <section className="border-t border-brand-navy/10 bg-[#f8fafc] py-10">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0056d2]">Most popular</p>
              <h2 className="font-display mt-1 text-2xl font-extrabold text-brand-navy">Programs learners start with</h2>
            </div>
            <div className="flex gap-2">
              <Link href="/explore/catalog?sort=rating" className="rounded-full border border-brand-navy/15 bg-white px-3 py-1.5 text-[11px] font-semibold text-brand-navy">
                Top rated
              </Link>
              <Link href="/explore/catalog?kind=professional-certificate" className="rounded-full border border-brand-navy/15 bg-white px-3 py-1.5 text-[11px] font-semibold text-brand-navy">
                Certificates
              </Link>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((listing) => (
              <ProgramCard
                key={listing.slug}
                listing={listing}
                partner={partnerMap.get(listing.partnerSlug)}
                category={categoryMap.get(listing.categorySlug)}
              />
            ))}
          </div>
          {featured.length === 0 && (
            <p className="mt-4 text-sm text-brand-slate">Featured programs load from the database — run a scrape or refresh.</p>
          )}
        </div>
      </section>

      <section className="bg-brand-navy py-10 text-white">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-lime">Job-ready</p>
              <h2 className="font-display mt-1 text-2xl font-extrabold">Professional Certificates</h2>
              <p className="mt-1 max-w-xl text-[12.5px] text-white/60">
                Multi-course programs from Google, IBM, Meta and GuideSoft Labs — each mapped to an entry-level role and
                a placement sprint.
              </p>
            </div>
            <Link href="/explore/catalog?kind=professional-certificate" className="rounded-full border border-white/25 px-4 py-2 text-[11px] font-bold text-white hover:border-brand-lime hover:text-brand-lime">
              All certificates →
            </Link>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {certificates.map((listing) => {
              const partner = partnerMap.get(listing.partnerSlug);
              return (
                <Link
                  key={listing.slug}
                  href={`/explore/programs/${listing.slug}`}
                  className="group rounded-xl border border-white/12 bg-white/[0.05] p-4 transition hover:border-brand-lime/50 hover:bg-white/[0.08]"
                >
                  <div className="flex items-center gap-2">
                    <PartnerMark partner={partner} size="sm" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">{partner?.name}</span>
                  </div>
                  <p className="font-display mt-2 text-[14px] font-extrabold leading-snug group-hover:text-brand-lime">
                    {listing.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-white/50">{listing.summary}</p>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-white/45">
                    <Stars rating={listing.rating} />
                    <span>{listing.weeks} weeks · ₹{listing.priceInr.toLocaleString("en-IN")}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <ExploreShell
        eyebrow="Trending now"
        title="AI & agents this month"
        description="The fastest-growing category in the marketplace — and the one GuideSoft teaches with live browser agents."
        action={
          <Link href="/explore/catalog?category=ai" className="text-[12px] font-bold text-[#0056d2] underline underline-offset-4">
            Browse AI programs →
          </Link>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {aiPrograms.map((listing) => (
            <ProgramCard
              key={listing.slug}
              listing={listing}
              partner={partnerMap.get(listing.partnerSlug)}
              category={categoryMap.get(listing.categorySlug)}
            />
          ))}
        </div>
      </ExploreShell>

      <section className="border-t border-brand-navy/10 bg-[#f6f9ff] py-10">
        <div className="container-x">
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0056d2]">Why GuideSoft Explore</p>
              <h2 className="font-display mt-1 text-2xl font-extrabold text-brand-navy">
                Marketplace breadth, classroom depth.
              </h2>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {why.map((item) => (
                  <div key={item.title} className="rounded-xl border border-brand-navy/10 bg-white p-3.5">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#0056d2]/10 font-display text-sm font-black text-[#0056d2]">
                      {item.icon}
                    </span>
                    <p className="mt-2 text-[12.5px] font-extrabold text-brand-navy">{item.title}</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-brand-slate">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-brand-navy/10 bg-white p-5">
              <p className="font-display text-lg font-extrabold text-brand-navy">Keep the catalog fresh with Firecrawl</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-brand-slate">
                Our agents map a site, scrape each course page to clean markdown, extract title, skills and outline,
                then import it into this catalog. Every run is logged with engine, credits and duration.
              </p>
              <ol className="mt-3 space-y-2">
                {[
                  { step: "Map", detail: "Firecrawl /v2/map discovers every course-like route." },
                  { step: "Scrape", detail: "/v2/scrape returns markdown + links, JS-rendered." },
                  { step: "Extract", detail: "An LLM normalises title, partner, skills and modules." },
                  { step: "Publish", detail: "One click imports the program into Explore." },
                ].map((item) => (
                  <li key={item.step} className="flex gap-2.5">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#0056d2] text-[9px] font-black text-white">
                      {item.step[0]}
                    </span>
                    <p className="text-[11.5px] leading-relaxed text-brand-slate">
                      <strong className="text-brand-navy">{item.step}</strong> — {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link href="/scrape" className="rounded-full bg-[#0056d2] px-4 py-2.5 text-center text-[11.5px] font-bold text-white hover:bg-brand-navy">
                  Run a scrape
                </Link>
                <Link href="/courses" className="rounded-full border border-brand-navy/20 px-4 py-2.5 text-center text-[11.5px] font-bold text-brand-navy hover:border-brand-navy">
                  GuideSoft programs
                </Link>
              </div>
              <p className="mt-3 rounded-lg bg-brand-cream px-3 py-2 text-[10.5px] text-brand-slate">
                {stats.jobs} scrape jobs · {stats.scraped} imported programs · {stats.credits} credits consumed
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#0056d2] py-10 text-white">
        <div className="container-x flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Ready when you are</p>
            <h2 className="font-display mt-1 max-w-xl text-2xl font-black leading-tight">
              Finish the online program, then get placed with GuideSoft.
            </h2>
            <p className="mt-2 max-w-xl text-[12.5px] text-white/70">
              Every Explore listing links to the matching GuideSoft bootcamp, live trainer and placement cell. Talk to
              admissions on 888 4162 999 / 8500 64 7979.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/explore/catalog" className="rounded-full bg-white px-5 py-3 text-[12.5px] font-bold text-[#0056d2]">
              Browse all programs
            </Link>
            <Link href="/copilot" className="rounded-full border border-white/40 px-5 py-3 text-[12.5px] font-bold text-white hover:border-brand-lime hover:text-brand-lime">
              Ask the AI copilot
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
