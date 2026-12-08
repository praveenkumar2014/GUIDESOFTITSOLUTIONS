import { extractListingDraft, firecrawlStatusLabel, isFirecrawlConfigured, runFirecrawl } from "@/lib/firecrawl";
import type { FirecrawlMode } from "@/lib/firecrawl";
import { getScrapeJobs, importDraftToListing, saveScrapeJob } from "@/lib/marketplace";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

const COURSE_ROUTE = /(learn|course|specialization|specialisation|professional-certificate|degree|program)/i;

export async function GET() {
  try {
    const jobs = await getScrapeJobs(12);
    return Response.json({
      ok: true,
      configured: isFirecrawlConfigured(),
      engine: firecrawlStatusLabel(),
      jobs,
    });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: string;
      url?: string;
      query?: string;
      limit?: number;
      categorySlug?: string;
      partnerSlug?: string;
    };
    const action = body.action ?? "scrape";
    if (!["scrape", "map", "search", "import"].includes(action)) {
      return Response.json({ ok: false, error: "Unknown action" }, { status: 400 });
    }

    const mode: FirecrawlMode = action === "import" ? "scrape" : (action as FirecrawlMode);
    if (mode !== "search" && !body.url) {
      return Response.json({ ok: false, error: "A URL is required." }, { status: 400 });
    }
    if (body.url && !/^https?:\/\//i.test(body.url.trim())) {
      return Response.json({ ok: false, error: "URL must start with http:// or https://" }, { status: 400 });
    }
    if (mode === "search" && (!body.query || body.query.trim().length < 2)) {
      return Response.json({ ok: false, error: "Enter a search query." }, { status: 400 });
    }

    const outcome = await runFirecrawl({
      mode,
      url: body.url?.trim(),
      query: body.query?.trim(),
      limit: body.limit,
    });

    const isScrape = mode === "scrape";
    const shortlist = isScrape
      ? []
      : outcome.links
          .filter((link) => COURSE_ROUTE.test(link.url))
          .slice(0, 12)
          .map((link) => ({ url: link.url, title: link.title ?? null }));

    const draft = isScrape && outcome.status === "success" ? extractListingDraft(outcome, {
      categorySlug: body.categorySlug,
      partnerSlug: body.partnerSlug,
    }) : null;

    let listing = null;
    if (action === "import") {
      if (!draft) {
        return Response.json({ ok: false, error: "Nothing could be extracted from that URL." }, { status: 422 });
      }
      listing = await importDraftToListing(draft, outcome.engine);
    }

    const job = await saveScrapeJob({
      mode: outcome.mode,
      engine: outcome.engine,
      url: outcome.url,
      query: outcome.query,
      status: outcome.status,
      title: outcome.title,
      description: outcome.description,
      markdown: outcome.markdown,
      links: outcome.links,
      credits: outcome.credits,
      durationMs: outcome.durationMs,
      note: outcome.note,
      listingSlug: listing?.slug ?? null,
    });

    return Response.json({
      ok: true,
      engine: outcome.engine,
      configured: isFirecrawlConfigured(),
      job,
      outcome: {
        ...outcome,
        markdown: outcome.markdown.slice(0, 8_000),
        links: outcome.links.slice(0, 60),
      },
      shortlist,
      draft,
      listing,
    });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "Scrape failed" },
      { status: 500 },
    );
  }
}
