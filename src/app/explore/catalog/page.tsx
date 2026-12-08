import Link from "next/link";
import { getListings, getMarketplaceMeta, getMarketplaceStats } from "@/lib/marketplace";
import { ExploreNav, PartnerMark, ProgramCard } from "@/components/explore/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Catalog · GuideSoft Explore",
  description: "Browse every course, specialization, professional certificate and degree in the GuideSoft Explore marketplace.",
};

type Params = {
  q?: string;
  category?: string;
  partner?: string;
  kind?: string;
  level?: string;
  sort?: string;
};

const kinds = [
  { value: "all", label: "All types" },
  { value: "course", label: "Courses" },
  { value: "specialization", label: "Specializations" },
  { value: "professional-certificate", label: "Professional Certificates" },
];
const levels = ["all", "Beginner", "Intermediate", "Advanced"];
const sorts = [
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Highest rated" },
  { value: "newest", label: "Newest" },
  { value: "price", label: "Price: low to high" },
];

function buildHref(current: Params, patch: Partial<Params>) {
  const merged: Record<string, string> = {};
  for (const [key, value] of Object.entries({ ...current, ...patch })) {
    if (value && value !== "all") merged[key] = String(value);
  }
  const query = new URLSearchParams(merged).toString();
  return `/explore/catalog${query ? `?${query}` : ""}`;
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const [results, meta, stats, everything] = await Promise.all([
    getListings({
      q: params.q,
      category: params.category,
      partner: params.partner,
      kind: params.kind,
      level: params.level,
      sort: (params.sort as "popular" | "rating" | "newest" | "price" | undefined) ?? "popular",
    }),
    getMarketplaceMeta(),
    getMarketplaceStats(),
    getListings(),
  ]);

  const partnerMap = new Map(meta.partners.map((partner) => [partner.slug, partner]));
  const categoryMap = new Map(meta.categories.map((category) => [category.slug, category]));
  const categoryCounts = new Map<string, number>();
  const partnerCounts = new Map<string, number>();
  for (const listing of everything) {
    categoryCounts.set(listing.categorySlug, (categoryCounts.get(listing.categorySlug) ?? 0) + 1);
    partnerCounts.set(listing.partnerSlug, (partnerCounts.get(listing.partnerSlug) ?? 0) + 1);
  }

  const activeFilterCount = ["category", "partner", "kind", "level"].filter(
    (key) => params[key as keyof Params] && params[key as keyof Params] !== "all",
  ).length;

  return (
    <main>
      <ExploreNav active="All programs" />

      <section className="border-b border-brand-navy/10 bg-[#f6f9ff] py-7">
        <div className="container-x">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-brand-slate">
            <Link href="/explore" className="hover:text-[#0056d2]">
              Explore
            </Link>
            <span>/</span>
            <span className="text-brand-navy">Catalog</span>
            {params.category && (
              <>
                <span>/</span>
                <span className="text-brand-navy">{categoryMap.get(params.category)?.name ?? params.category}</span>
              </>
            )}
          </nav>
          <h1 className="font-display mt-2 text-2xl font-black text-brand-navy sm:text-3xl">
            {params.category ? categoryMap.get(params.category)?.name ?? "Catalog" : "Explore the full catalog"}
          </h1>
          <p className="mt-1 max-w-2xl text-[12.5px] text-brand-slate">
            {results.length} program{results.length === 1 ? "" : "s"} from {stats.partners} partners
            {params.q ? ` matching “${params.q}”` : ""} · {stats.categories} subject categories
          </p>

          <form action="/explore/catalog" method="get" className="mt-4 flex flex-col gap-2 sm:flex-row">
            {params.category && <input type="hidden" name="category" value={params.category} />}
            <input
              name="q"
              defaultValue={params.q ?? ""}
              placeholder="Search skills, programs or partners…"
              className="w-full rounded-lg border border-brand-navy/20 bg-white px-3.5 py-2.5 text-[13px] outline-none focus:border-[#0056d2] sm:max-w-md"
            />
            <button type="submit" className="rounded-lg bg-[#0056d2] px-5 py-2.5 text-[12.5px] font-bold text-white hover:bg-brand-navy">
              Search
            </button>
            {activeFilterCount + (params.q ? 1 : 0) > 0 && (
              <Link
                href="/explore/catalog"
                className="rounded-lg border border-brand-navy/20 px-4 py-2.5 text-center text-[12px] font-semibold text-brand-navy"
              >
                Clear all
              </Link>
            )}
          </form>
        </div>
      </section>

      <section className="container-x py-7">
        <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
          <aside className="space-y-4">
            <div className="rounded-xl border border-brand-navy/10 bg-white p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-slate">Filter by</p>

              <p className="mt-3 text-[11px] font-bold text-brand-navy">Subject</p>
              <ul className="mt-1.5 space-y-0.5">
                <li>
                  <Link
                    href={buildHref(params, { category: "all" })}
                    className={`flex items-center justify-between rounded px-2 py-1.5 text-[11.5px] ${
                      !params.category || params.category === "all" ? "bg-[#0056d2]/10 font-bold text-[#0056d2]" : "text-brand-navy/75 hover:bg-brand-cream"
                    }`}
                  >
                    All subjects <span className="text-[10px] text-brand-slate">{everything.length}</span>
                  </Link>
                </li>
                {meta.categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={buildHref(params, { category: category.slug })}
                      className={`flex items-center justify-between rounded px-2 py-1.5 text-[11.5px] ${
                        params.category === category.slug ? "bg-[#0056d2]/10 font-bold text-[#0056d2]" : "text-brand-navy/75 hover:bg-brand-cream"
                      }`}
                    >
                      <span className="truncate">{category.name}</span>
                      <span className="text-[10px] text-brand-slate">{categoryCounts.get(category.slug) ?? 0}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-[11px] font-bold text-brand-navy">Program type</p>
              <ul className="mt-1.5 space-y-0.5">
                {kinds.map((kind) => (
                  <li key={kind.value}>
                    <Link
                      href={buildHref(params, { kind: kind.value })}
                      className={`block rounded px-2 py-1.5 text-[11.5px] ${
                        (params.kind ?? "all") === kind.value ? "bg-[#0056d2]/10 font-bold text-[#0056d2]" : "text-brand-navy/75 hover:bg-brand-cream"
                      }`}
                    >
                      {kind.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-[11px] font-bold text-brand-navy">Level</p>
              <ul className="mt-1.5 space-y-0.5">
                {levels.map((level) => (
                  <li key={level}>
                    <Link
                      href={buildHref(params, { level })}
                      className={`block rounded px-2 py-1.5 text-[11.5px] capitalize ${
                        (params.level ?? "all") === level ? "bg-[#0056d2]/10 font-bold text-[#0056d2]" : "text-brand-navy/75 hover:bg-brand-cream"
                      }`}
                    >
                      {level === "all" ? "All levels" : level}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-brand-navy/10 bg-white p-3.5">
              <p className="text-[11px] font-bold text-brand-navy">Partner</p>
              <div className="mt-2 space-y-0.5">
                {meta.partners.slice(0, 10).map((partner) => (
                  <Link
                    key={partner.slug}
                    href={buildHref(params, { partner: partner.slug })}
                    className={`flex items-center justify-between gap-2 rounded px-2 py-1.5 ${
                      params.partner === partner.slug ? "bg-[#0056d2]/10" : "hover:bg-brand-cream"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <PartnerMark partner={partner} size="sm" />
                      <span className="truncate text-[11px] font-semibold text-brand-navy">{partner.name}</span>
                    </span>
                    <span className="text-[10px] text-brand-slate">{partnerCounts.get(partner.slug) ?? 0}</span>
                  </Link>
                ))}
              </div>
              <Link href="/explore" className="mt-3 block text-[10.5px] font-bold text-[#0056d2] underline underline-offset-2">
                All partners →
              </Link>
            </div>

            <div className="rounded-xl border border-brand-navy/10 bg-brand-navy p-3.5 text-white">
              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-lime">Add to the catalog</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-white/65">
                Scrape any course page with a Firecrawl agent and import it here.
              </p>
              <Link href="/scrape" className="mt-2.5 block rounded-full bg-brand-lime py-2 text-center text-[11px] font-bold text-brand-navy">
                Open scrape console
              </Link>
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11.5px] font-semibold text-brand-slate">
                Showing <strong className="text-brand-navy">{results.length}</strong> of {everything.length} programs
              </p>
              <div className="flex flex-wrap gap-1">
                {sorts.map((sort) => (
                  <Link
                    key={sort.value}
                    href={buildHref(params, { sort: sort.value })}
                    className={`rounded-full px-2.5 py-1.5 text-[10.5px] font-semibold ${
                      (params.sort ?? "popular") === sort.value
                        ? "bg-brand-navy text-brand-lime"
                        : "bg-brand-cream text-brand-navy/70 hover:bg-brand-navy/10"
                    }`}
                  >
                    {sort.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((listing) => (
                <ProgramCard
                  key={listing.slug}
                  listing={listing}
                  partner={partnerMap.get(listing.partnerSlug)}
                  category={categoryMap.get(listing.categorySlug)}
                />
              ))}
            </div>

            {results.length === 0 && (
              <div className="mt-4 rounded-xl border border-dashed border-brand-navy/20 bg-white px-6 py-12 text-center">
                <p className="font-display text-lg font-extrabold text-brand-navy">Nothing matches those filters.</p>
                <p className="mt-1 text-[12.5px] text-brand-slate">
                  Try another subject, clear the filters, or scrape a new program into the catalog.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Link href="/explore/catalog" className="rounded-full bg-[#0056d2] px-4 py-2 text-[11.5px] font-bold text-white">
                    Clear filters
                  </Link>
                  <Link href="/scrape" className="rounded-full border border-brand-navy/20 px-4 py-2 text-[11.5px] font-bold text-brand-navy">
                    Scrape a program
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
