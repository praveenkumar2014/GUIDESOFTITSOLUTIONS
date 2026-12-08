import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { activity, categories, listings, partners, scrapeJobs } from "@/db/schema";
import type { ListingDraft } from "@/lib/firecrawl";

export type ListingFilters = {
  category?: string;
  partner?: string;
  kind?: string;
  level?: string;
  q?: string;
  sort?: "popular" | "rating" | "newest" | "price";
  limit?: number;
  featuredOnly?: boolean;
};

export async function getMarketplaceMeta() {
  await ensureSeeded();
  const [partnerRows, categoryRows] = await Promise.all([
    db.select().from(partners).orderBy(partners.name),
    db.select().from(categories).orderBy(categories.sort),
  ]);
  return { partners: partnerRows, categories: categoryRows };
}

export async function getListings(filters: ListingFilters = {}) {
  await ensureSeeded();
  const clauses = [];
  if (filters.category && filters.category !== "all") clauses.push(eq(listings.categorySlug, filters.category));
  if (filters.partner && filters.partner !== "all") clauses.push(eq(listings.partnerSlug, filters.partner));
  if (filters.kind && filters.kind !== "all") clauses.push(eq(listings.kind, filters.kind));
  if (filters.level && filters.level !== "all") clauses.push(eq(listings.level, filters.level));
  if (filters.featuredOnly) clauses.push(eq(listings.featured, true));
  if (filters.q) {
    const term = `%${filters.q}%`;
    clauses.push(
      or(
        ilike(listings.title, term),
        ilike(listings.summary, term),
        sql`${listings.skills}::text ilike ${term}`,
        sql`${listings.partnerSlug} ilike ${term}`,
      ),
    );
  }

  const order =
    filters.sort === "rating"
      ? [desc(listings.rating), desc(listings.reviewCount)]
      : filters.sort === "newest"
        ? [desc(listings.id)]
        : filters.sort === "price"
          ? [listings.priceInr, desc(listings.learners)]
          : [desc(listings.learners), desc(listings.rating)];

  const query = db
    .select()
    .from(listings)
    .where(clauses.length ? and(...clauses) : undefined)
    .orderBy(...order);

  return filters.limit ? query.limit(filters.limit) : query;
}

export async function getListingBySlug(slug: string) {
  await ensureSeeded();
  const rows = await db.select().from(listings).where(eq(listings.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getPartnerBySlug(slug: string) {
  await ensureSeeded();
  const rows = await db.select().from(partners).where(eq(partners.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getRelatedListings(categorySlug: string, excludeSlug: string, limit = 3) {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(listings)
    .where(eq(listings.categorySlug, categorySlug))
    .orderBy(desc(listings.learners));
  return rows.filter((row) => row.slug !== excludeSlug).slice(0, limit);
}

export async function getListingsByPartner(partnerSlug: string) {
  await ensureSeeded();
  return db.select().from(listings).where(eq(listings.partnerSlug, partnerSlug)).orderBy(desc(listings.learners));
}

export async function getScrapeJobs(limit = 10) {
  await ensureSeeded();
  return db.select().from(scrapeJobs).orderBy(desc(scrapeJobs.id)).limit(limit);
}

export async function getMarketplaceStats() {
  await ensureSeeded();
  const [listingStats] = await db
    .select({
      count: sql<number>`count(*)::int`,
      learners: sql<number>`coalesce(sum(${listings.learners}),0)::int`,
      partners: sql<number>`count(distinct ${listings.partnerSlug})::int`,
      scraped: sql<number>`coalesce(sum(case when ${listings.sourceEngine} <> 'curated · coursera-style map' then 1 else 0 end),0)::int`,
    })
    .from(listings);
  const [jobStats] = await db
    .select({
      count: sql<number>`count(*)::int`,
      credits: sql<number>`coalesce(sum(${scrapeJobs.credits}),0)::int`,
      chars: sql<number>`coalesce(sum(${scrapeJobs.markdownChars}),0)::int`,
    })
    .from(scrapeJobs);
  const [categoryCount] = await db.select({ count: sql<number>`count(*)::int` }).from(categories);

  return {
    listings: listingStats?.count ?? 0,
    learners: listingStats?.learners ?? 0,
    partners: listingStats?.partners ?? 0,
    scraped: listingStats?.scraped ?? 0,
    categories: categoryCount?.count ?? 0,
    jobs: jobStats?.count ?? 0,
    credits: jobStats?.credits ?? 0,
    scrapedChars: jobStats?.chars ?? 0,
  };
}

export async function saveScrapeJob(input: {
  mode: "scrape" | "map" | "search";
  engine: "firecrawl" | "local";
  url: string | null;
  query: string | null;
  status: "success" | "failed";
  title: string | null;
  description: string | null;
  markdown: string;
  links: { url: string; title?: string | null }[];
  credits: number;
  durationMs: number;
  note: string;
  listingSlug?: string | null;
}) {
  const [job] = await db
    .insert(scrapeJobs)
    .values({
      mode: input.mode,
      engine: input.engine,
      url: input.url,
      query: input.query,
      status: input.status,
      title: input.title,
      description: input.description,
      markdown: input.markdown.slice(0, 20_000),
      links: input.links.slice(0, 120),
      credits: input.credits,
      markdownChars: input.markdown.length,
      durationMs: input.durationMs,
      note: input.note,
      listingSlug: input.listingSlug ?? null,
    })
    .returning();
  return job;
}

export async function importDraftToListing(draft: ListingDraft, engine: "firecrawl" | "local") {
  await ensureSeeded();

  const partnerRows = await db.select().from(partners);
  const categoryRows = await db.select().from(categories);
  const partner = partnerRows.find((row) => row.slug === draft.partnerSlug) ?? partnerRows[0];
  const category =
    categoryRows.find((row) => row.slug === draft.categorySlug) ??
    categoryRows.find((row) => row.slug === "computer-science") ??
    categoryRows[0];

  let slug = draft.slug || "imported-program";
  const existing = await db.select({ slug: listings.slug }).from(listings);
  const taken = new Set(existing.map((row) => row.slug));
  if (taken.has(slug)) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const [created] = await db
    .insert(listings)
    .values({
      slug,
      title: draft.title,
      partnerSlug: partner?.slug ?? "guide-soft-labs",
      categorySlug: category?.slug ?? "computer-science",
      kind: draft.kind,
      level: draft.level,
      durationHours: draft.durationHours,
      weeks: draft.weeks,
      rating: 46,
      reviewCount: 0,
      learners: 1,
      priceInr: 0,
      freeAudit: true,
      badge: engine === "firecrawl" ? "Scraped · Firecrawl" : "Scraped · local engine",
      summary: draft.summary.slice(0, 500),
      outcomes: draft.outcomes,
      skills: draft.skills,
      modules: draft.modules,
      instructors: [{ name: "GuideSoft curriculum review", role: "Pending mentor verification" }],
      reviews: [],
      guidesoftCourseSlug: null,
      sourceUrl: draft.sourceUrl || null,
      sourceEngine: engine,
      featured: false,
    })
    .returning();

  await db.insert(activity).values({
    kind: "source",
    title: `Scraped program imported · ${created.title}`,
    detail: `${category?.name ?? "Uncategorised"} · ${draft.skills.length} skills · ${engine} engine`,
  });

  return created;
}
