import { runFirecrawl } from "@/lib/firecrawl";
import type { ScrapeOutcome } from "@/lib/firecrawl";
import { saveScrapeJob } from "@/lib/marketplace";

export { runFirecrawl };
export type { ScrapeOutcome };

/** Persist a Firecrawl/agent outcome to the scrape job log so /scrape and /dashboard stay in sync. */
export async function saveScrapeJobFromOutcome(outcome: ScrapeOutcome) {
  return saveScrapeJob({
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
  });
}
