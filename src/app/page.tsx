import Link from "next/link";
import { getAgents, getCourses, getFeaturedCourses, getPipelines, getStats, getTracks } from "@/lib/data";
import { getListings, getMarketplaceMeta, getMarketplaceStats } from "@/lib/marketplace";
import { PartnerMark, ProgramCard } from "@/components/explore/ui";
import { getEngineInfo } from "@/lib/assistant";
import { ArrowLink, CourseCard, SectionHeading, Tag } from "@/components/ui";
import { CampusStrip, FinalCta, Hero, PlacementSection, PlatformSection, SkillsBand } from "@/components/landing-sections";
import { PhaseRoadmap } from "@/components/phase-roadmap";
import { Reveal, ScrollProgress, Stagger, StaggerItem } from "@/components/motion";

export const dynamic = "force-dynamic";

const trackIcons: Record<string, string> = {
  "ai-data": "✦",
  "full-stack": "</>",
  "cloud-devops": "☁",
  "qa-automation": "✓",
  "enterprise-sap": "▦",
  "design-product": "◈",
};

export default async function HomePage() {
  const [tracks, featured, agents, pipelines, stats, allCourses, explore, exploreMeta, exploreStats] = await Promise.all([
    getTracks(),
    getFeaturedCourses(6),
    getAgents(),
    getPipelines(),
    getStats(),
    getCourses(),
    getListings({ sort: "popular", limit: 4 }),
    getMarketplaceMeta(),
    getMarketplaceStats(),
  ]);
  const explorePartners = new Map(exploreMeta.partners.map((partner) => [partner.slug, partner]));
  const exploreCategories = new Map(exploreMeta.categories.map((category) => [category.slug, category]));
  const engine = getEngineInfo();
  const avgPlacement = Math.round(
    allCourses.reduce((sum, course) => sum + course.placementRate, 0) / Math.max(allCourses.length, 1),
  );
  const trackCounts = new Map<string, number>();
  for (const course of allCourses) {
    trackCounts.set(course.trackSlug, (trackCounts.get(course.trackSlug) ?? 0) + 1);
  }

  return (
    <main>
      <ScrollProgress />
      <Hero
        stats={{
          learners: stats.learners,
          courses: stats.courses,
          placementRate: avgPlacement,
          agentRuns: stats.agentRuns,
          pipelineSuccessRate: stats.pipelineSuccessRate,
          sources: stats.sources,
        }}
        agents={agents}
        pipelines={pipelines}
      />

      <SkillsBand />
      <CampusStrip />

      <section className="bg-brand-cream py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow="Skill tracks"
            title={
              <>
                Career tracks mapped to
                <br className="hidden sm:block" /> real hiring demand
              </>
            }
            description="Each track stacks a core program, an AI augmentation module and a placement sprint. Pick the destination first — the copilot will sequence the rest."
            action={<ArrowLink href="/courses">View all {stats.courses} programs</ArrowLink>}
          />

          <Stagger className="mt-8 grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3" step={0.07}>
            {tracks.map((track, index) => (
              <StaggerItem key={track.slug}>
              <Link
                href={`/courses?track=${track.slug}`}
                className="card-hover group relative block h-full overflow-hidden rounded-2xl border border-brand-navy/10 bg-white p-4 sm:p-5"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-navy font-mono text-sm font-bold text-brand-lime">
                    {trackIcons[track.slug] ?? "✦"}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-brand-slate">
                    {trackCounts.get(track.slug) ?? 0} programs
                  </span>
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-flame">{track.eyebrow}</p>
                <h3 className="font-display mt-1 text-lg font-extrabold text-brand-navy group-hover:text-brand-flame">
                  {track.name}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-brand-slate">{track.blurb}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-brand-navy underline decoration-brand-lime decoration-2 underline-offset-4">
                    Explore track
                  </span>
                  <span className="font-display text-xs font-black text-brand-navy/20">0{index + 1}</span>
                </div>
              </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="border-y border-brand-navy/10 bg-white py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow="Most enrolled"
            title="Flagship programs starting Monday"
            description="Live instructor-led batches in Hyderabad and online. Fees cover labs, mentor reviews, the AI copilot and placement support."
            action={<ArrowLink href="/courses">Compare every program</ArrowLink>}
          />
          <Stagger className="mt-8 grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3" step={0.06}>
            {featured.map((course) => (
              <StaggerItem key={course.slug} className="h-full">
                <CourseCard
                  course={course}
                  trackName={tracks.find((track) => track.slug === course.trackSlug)?.name}
                />
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-navy/10 bg-brand-cream px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone="navy">Corporate training</Tag>
              <p className="text-[13px] text-brand-slate">
                Upskilling a team of 10+? We run private AI &amp; cloud cohorts with dedicated browser-agent tooling.
              </p>
            </div>
            <a href="mailto:info@guideitsol.com" className="text-xs font-bold text-brand-navy underline decoration-brand-flame decoration-2 underline-offset-4">
              info@guideitsol.com
            </a>
          </div>
        </div>
      </section>

      <section className="border-y border-brand-navy/10 bg-white py-14">
        <div className="container-x">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#0056d2] px-2 py-1 font-display text-[9.5px] font-black uppercase tracking-[0.14em] text-white">
                  New
                </span>
                <p className="eyebrow text-brand-flame">GuideSoft Explore · course marketplace</p>
              </div>
              <h2 className="font-display mt-2 text-3xl font-extrabold leading-[1.05] text-brand-navy sm:text-4xl">
                A Coursera-style catalog,
                <br />
                kept current by <span className="text-[#0056d2]">scraping agents.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-slate">
                {exploreStats.listings} programs across {exploreStats.categories} subjects from {exploreStats.partners}{" "}
                universities and companies. Our Firecrawl agents map and scrape partner pages, then import the best
                programs into the catalog — every listing links back to a GuideSoft placement track.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/explore" className="rounded-full bg-[#0056d2] px-5 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-brand-navy">
                  Explore the marketplace
                </Link>
                <Link href="/scrape" className="rounded-full border-2 border-brand-navy/15 px-5 py-2.5 text-[12.5px] font-bold text-brand-navy transition hover:border-brand-navy">
                  Run a Firecrawl scrape
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                {exploreMeta.partners.slice(0, 7).map((partner) => (
                  <Link key={partner.slug} href={`/explore/partners/${partner.slug}`} className="flex items-center gap-1.5 opacity-80 hover:opacity-100">
                    <PartnerMark partner={partner} size="sm" />
                    <span className="text-[10.5px] font-bold text-brand-navy">{partner.name}</span>
                  </Link>
                ))}
              </div>
            </div>
            <Reveal delay={0.1} className="grid shrink-0 grid-cols-2 gap-2">
              {[
                { value: `${exploreStats.listings}`, label: "Programs" },
                { value: `${exploreStats.partners}`, label: "Partners" },
                { value: `${exploreStats.jobs}`, label: "Scrape jobs" },
                { value: `${exploreStats.scraped}`, label: "Imported" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-brand-navy/10 bg-[#f6f9ff] px-4 py-3 text-center">
                  <p className="font-display text-xl font-extrabold text-[#0056d2]">{item.value}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-brand-slate">{item.label}</p>
                </div>
              ))}
            </Reveal>
          </div>

          <Stagger className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" step={0.06}>
            {explore.map((listing) => (
              <StaggerItem key={listing.slug} className="h-full">
                <ProgramCard
                  listing={listing}
                  partner={explorePartners.get(listing.partnerSlug)}
                  category={exploreCategories.get(listing.categorySlug)}
                />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <PlatformSection
        agents={agents}
        pipelines={pipelines}
        engineLabel={engine.label}
        stats={{
          agentRuns: stats.agentRuns,
          agentTokens: stats.agentTokens,
          pipelineSuccessRate: stats.pipelineSuccessRate,
          sourceItems: stats.sourceItems,
        }}
      />

      <PlacementSection />
      <PhaseRoadmap />
      <FinalCta />
    </main>
  );
}
