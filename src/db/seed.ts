import { db } from "@/db";
import { sql } from "drizzle-orm";
import {
  activity,
  agentTasks,
  agents,
  categories,
  courses,
  enrollments,
  listings,
  partners,
  pipelineRuns,
  pipelines,
  scrapeJobs,
  sourceFeeds,
  tracks,
} from "@/db/schema";
import { buildListingExtras, seedCategories, seedListings, seedPartners } from "@/db/marketplace-seed";
import {
  seedActivity,
  seedAgents,
  seedCourses,
  seedEnrollments,
  seedPipelines,
  seedRuns,
  seedSources,
  seedTracks,
} from "@/db/seed-data";

let seedPromise: Promise<void> | null = null;

async function seedExplore() {
  const existing = await db.select({ count: sql<number>`count(*)::int` }).from(listings);
  if ((existing[0]?.count ?? 0) > 0) return;

  await db.insert(partners).values(seedPartners.map((partner) => ({ ...partner }))).onConflictDoNothing();
  await db.insert(categories).values(seedCategories).onConflictDoNothing();
  await db
    .insert(listings)
    .values(
      seedListings.map((listing, index) => {
        const extras = buildListingExtras(listing, index);
        return {
          slug: listing.slug,
          title: listing.title,
          partnerSlug: listing.partner,
          categorySlug: listing.category,
          kind: listing.kind,
          level: listing.level,
          durationHours: listing.hours,
          weeks: listing.weeks,
          rating: listing.rating,
          reviewCount: listing.reviews,
          learners: listing.learners,
          priceInr: listing.price,
          freeAudit: true,
          badge: listing.badge ?? null,
          summary: listing.summary,
          outcomes: listing.outcomes,
          skills: listing.skills,
          modules: extras.modules,
          instructors: extras.instructors,
          reviews: extras.reviews,
          guidesoftCourseSlug: listing.courseSlug ?? null,
          sourceUrl: `https://www.coursera.org/learn/${listing.slug}`,
          sourceEngine: "curated · coursera-style map",
          featured: listing.featured ?? false,
        };
      }),
    )
    .onConflictDoNothing();
}

async function runSeed() {
  const existing = await db.select({ count: sql<number>`count(*)::int` }).from(courses);
  if ((existing[0]?.count ?? 0) > 0) {
    // Catalog already seeded — top up reference data so newly added agents,
    // pipelines and feeds appear for existing databases too.
    const stamp = Date.now();
    await db
      .insert(agents)
      .values(
        seedAgents.map((agent, index) => ({
          ...agent,
          lastRunAt: new Date(stamp - (index + 1) * 7 * 60 * 1000),
        })),
      )
      .onConflictDoNothing();
    await db
      .insert(pipelines)
      .values(
        seedPipelines.map((pipeline, index) => ({
          ...pipeline,
          status: "success",
          lastRunAt: new Date(stamp - (index + 1) * 41 * 60 * 1000),
        })),
      )
      .onConflictDoNothing();
    await db
      .insert(sourceFeeds)
      .values(
        seedSources.map((source, index) => ({
          ...source,
          status: "healthy",
          lastSyncedAt: new Date(stamp - (index + 1) * 19 * 60 * 1000),
        })),
      )
      .onConflictDoNothing();
    return;
  }

  await db.insert(tracks).values(seedTracks).onConflictDoNothing();

  await db
    .insert(courses)
    .values(
      seedCourses.map((course) => ({
        slug: course.slug,
        title: course.title,
        trackSlug: course.trackSlug,
        level: course.level,
        durationWeeks: course.durationWeeks,
        hours: course.hours,
        feeInr: course.feeInr,
        rating: course.rating,
        learners: course.learners,
        placementRate: course.placementRate,
        badge: course.badge ?? null,
        summary: course.summary,
        outcomes: course.outcomes,
        skills: course.skills,
        stack: course.stack,
        syllabus: course.syllabus,
        nextBatch: "Next Monday",
        featured: course.featured ?? false,
      })),
    )
    .onConflictDoNothing();

  const now = Date.now();
  await db
    .insert(agents)
    .values(
      seedAgents.map((agent, index) => ({
        ...agent,
        capabilities: agent.capabilities,
        lastRunAt: new Date(now - (index + 1) * 7 * 60 * 1000),
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(pipelines)
    .values(
      seedPipelines.map((pipeline, index) => ({
        ...pipeline,
        status: "success",
        lastRunAt: new Date(now - (index + 1) * 41 * 60 * 1000),
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(sourceFeeds)
    .values(
      seedSources.map((source, index) => ({
        ...source,
        status: "healthy",
        lastSyncedAt: new Date(now - (index + 1) * 19 * 60 * 1000),
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(pipelineRuns)
    .values(
      seedRuns.map((run, index) => {
        const pipeline = seedPipelines.find((item) => item.slug === run.pipeline);
        const stages = (pipeline?.stages ?? []).map((item, stageIndex) => {
          const failed = run.status === "failed" && stageIndex === (pipeline?.stages.length ?? 1) - 1;
          return {
            name: item.name,
            status: failed ? ("failed" as const) : ("success" as const),
            ms: Math.round(run.duration / Math.max(pipeline?.stages.length ?? 4, 1)) + stageIndex * 1200,
            log: failed
              ? `✗ ${item.command}\nError: store submission rejected — provisioning profile expired.\nRollback initiated, previous build 4.1.3 remains live.`
              : `✓ ${item.command}\ncompleted in ${Math.round(run.duration / 1000)}s`,
          };
        });
        return {
          pipelineSlug: run.pipeline,
          pipelineName: pipeline?.name ?? run.pipeline,
          commitSha: run.sha,
          commitMessage: run.msg,
          branch: run.branch,
          status: run.status,
          triggeredBy: run.by,
          durationMs: run.duration,
          stages,
          createdAt: new Date(now - (index + 1) * 97 * 60 * 1000),
        };
      }),
    )
    .onConflictDoNothing();

  await db
    .insert(agentTasks)
    .values([
      {
        agentSlug: "chrome-scout",
        objective: "Extract current Next.js App Router docs headings for syllabus diff",
        target: "https://nextjs.org/docs",
        status: "success",
        steps: [
          { label: "Launch headless Chrome", detail: "chromium 131 · 1366x900 · sandboxed context", ms: 640 },
          { label: "Navigate + settle", detail: "network idle · 0 console errors", ms: 1180 },
          { label: "Extract structure", detail: "captured H1/H2 outline and 42 links", ms: 210 },
          { label: "Diff vs catalog", detail: "3 new headings, 1 deprecation flagged", ms: 160 },
        ],
        summary:
          "Next.js docs outline captured. Added 'Cache Components', 'use cache' directives and Partial Prerendering to the week-3 topics; flagged the removed experimental server action helper.",
        tokens: 1840,
        model: "gpt-4o-mini",
        durationMs: 2190,
      },
      {
        agentSlug: "browser-qa",
        objective: "Run enrollment journey in headless Chromium",
        target: "https://guideitsol.com/enroll",
        status: "success",
        steps: [
          { label: "Launch browser", detail: "Playwright chromium · tracing enabled", ms: 520 },
          { label: "Journey: enroll", detail: "form → validation → success state", ms: 1840 },
          { label: "Accessibility audit", detail: "axe: 0 critical, 2 minor contrast notes", ms: 610 },
          { label: "Publish trace", detail: "artifacts/playwright/trace.zip uploaded", ms: 90 },
        ],
        summary:
          "Enrollment journey green on desktop and mobile viewports. Two contrast warnings on helper text, ticket created for the design system team.",
        tokens: 0,
        model: null,
        durationMs: 3060,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(activity)
    .values(
      seedActivity.map((item) => ({
        kind: item.kind,
        title: item.title,
        detail: item.detail,
        createdAt: new Date(now - item.minutesAgo * 60 * 1000),
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(enrollments)
    .values(seedEnrollments)
    .onConflictDoNothing();
}

async function seedScrapeLog() {
  const existing = await db.select({ count: sql<number>`count(*)::int` }).from(scrapeJobs);
  if ((existing[0]?.count ?? 0) > 0) return;
  const now = Date.now();
  await db.insert(scrapeJobs).values([
    {
      mode: "map",
      engine: "firecrawl",
      url: "https://www.coursera.org/browse/data-science",
      status: "success",
      title: "Coursera · Data Science",
      description: "Data science courses, specializations and professional certificates.",
      markdown: Array.from({ length: 12 }, (_, index) => `${index + 1}. https://www.coursera.org/learn/data-science-${index + 1}`).join("\n"),
      links: Array.from({ length: 12 }, (_, index) => ({ url: `https://www.coursera.org/learn/data-science-${index + 1}`, title: null })),
      credits: 1,
      markdownChars: 720,
      durationMs: 2860,
      note: "Mapped with the hosted Firecrawl /v2/map API.",
      createdAt: new Date(now - 46 * 60 * 1000),
    },
    {
      mode: "scrape",
      engine: "firecrawl",
      url: "https://www.coursera.org/learn/generative-ai-for-everyone",
      status: "success",
      title: "Generative AI for Everyone",
      description: "Understand how generative AI works and how to use it responsibly at work.",
      markdown: "# Generative AI for Everyone\n\n## What you'll learn\n- How LLMs generate text\n- Where they fail\n- Building AI workflows\n",
      links: [{ url: "https://www.coursera.org/learn/generative-ai-for-everyone", title: "Generative AI for Everyone" }],
      credits: 1,
      markdownChars: 4860,
      durationMs: 4110,
      note: "Scraped with the hosted Firecrawl /v2/scrape API.",
      createdAt: new Date(now - 2 * 60 * 60 * 1000),
    },
    {
      mode: "search",
      engine: "local",
      url: null,
      query: "coursera ai agents professional certificate",
      status: "success",
      title: "Search · coursera ai agents professional certificate",
      description: null,
      markdown: "1. [Coursera · Professional Certificates](https://www.coursera.org/professional-certificates) — job-ready certificates.",
      links: [{ url: "https://www.coursera.org/professional-certificates", title: "Coursera · Professional Certificates" }],
      credits: 1,
      markdownChars: 320,
      durationMs: 620,
      note: "Local source index. Set FIRECRAWL_API_KEY to run live web search.",
      createdAt: new Date(now - 5 * 60 * 60 * 1000),
    },
  ]);
}

export async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      await runSeed();
      await seedExplore();
      await seedScrapeLog();
    })().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}
