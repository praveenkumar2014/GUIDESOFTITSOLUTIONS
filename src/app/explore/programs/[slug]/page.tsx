import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourseBySlug } from "@/lib/data";
import { getListings, getListingBySlug, getMarketplaceMeta, getPartnerBySlug, getRelatedListings } from "@/lib/marketplace";
import { ExploreNav, PartnerMark, ProgramCard, Stars, kindLabel } from "@/components/explore/ui";
import { EnrollForm } from "@/components/enroll-form";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) return { title: "Program not found · GuideSoft Explore" };
  return { title: `${listing.title} · GuideSoft Explore`, description: listing.summary };
}

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const [partner, meta, related, guidesoftCourse, all] = await Promise.all([
    getPartnerBySlug(listing.partnerSlug),
    getMarketplaceMeta(),
    getRelatedListings(listing.categorySlug, listing.slug),
    listing.guidesoftCourseSlug ? getCourseBySlug(listing.guidesoftCourseSlug) : Promise.resolve(null),
    getListings({ limit: 24 }),
  ]);
  const category = meta.categories.find((item) => item.slug === listing.categorySlug);
  const partnerMap = new Map(meta.partners.map((item) => [item.slug, item]));
  const categoryMap = new Map(meta.categories.map((item) => [item.slug, item]));
  const totalLessons = listing.modules.reduce((sum, module) => sum + module.lessons.length, 0);

  return (
    <main>
      <ExploreNav active="" />

      <section className="relative overflow-hidden border-b border-brand-navy/10 bg-white">
        <div
          className="absolute inset-x-0 top-0 h-40"
          style={{ background: `linear-gradient(120deg, ${partner?.color ?? "#0b1f38"}18, ${category?.color ?? "#0056d2"}12)` }}
        />
        <div className="container-x relative py-7">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-brand-slate">
            <Link href="/explore" className="hover:text-[#0056d2]">Explore</Link>
            <span>/</span>
            <Link href={`/explore/catalog?category=${listing.categorySlug}`} className="hover:text-[#0056d2]">
              {category?.name ?? listing.categorySlug}
            </Link>
            <span>/</span>
            <span className="truncate text-brand-navy">{listing.title}</span>
          </nav>

          <div className="mt-4 grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#0056d2]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0056d2]">
                  {kindLabel[listing.kind] ?? listing.kind}
                </span>
                {listing.badge && (
                  <span className="rounded bg-brand-lime px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-navy">
                    {listing.badge}
                  </span>
                )}
                <Link href={`/explore/partners/${listing.partnerSlug}`} className="flex items-center gap-1.5">
                  <PartnerMark partner={partner} size="sm" />
                  <span className="text-[11px] font-bold text-brand-navy underline decoration-brand-navy/20 underline-offset-2">
                    {partner?.name ?? listing.partnerSlug}
                  </span>
                </Link>
              </div>

              <h1 className="font-display mt-3 text-3xl font-black leading-[1.05] tracking-tight text-brand-navy sm:text-[2.5rem]">
                {listing.title}
              </h1>
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-brand-slate">{listing.summary}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] font-semibold text-brand-slate">
                <Stars rating={listing.rating} />
                <span>{listing.reviewCount.toLocaleString("en-IN")} reviews</span>
                <span className="h-3 w-px bg-brand-navy/15" />
                <span>{listing.learners.toLocaleString("en-IN")} learners</span>
                <span className="h-3 w-px bg-brand-navy/15" />
                <span>{listing.level}</span>
                <span className="h-3 w-px bg-brand-navy/15" />
                <span>{listing.weeks} weeks · {listing.durationHours} hours</span>
              </div>

              <div className="mt-5 rounded-xl border border-brand-navy/10 bg-[#f8fafc] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0056d2]">What you&apos;ll learn</p>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {listing.outcomes.map((outcome) => (
                    <div key={outcome} className="flex items-start gap-2 text-[12px] text-brand-navy">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-lime text-[9px] font-black text-brand-navy">✓</span>
                      {outcome}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {listing.skills.map((skill) => (
                  <span key={skill} className="rounded-full border border-brand-navy/15 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-brand-navy/80">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-brand-navy/12 bg-white p-4 shadow-[0_20px_45px_-40px_rgba(11,31,56,0.6)]">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">GuideSoft price</p>
                    <p className="font-display text-2xl font-black text-brand-navy">
                      {listing.priceInr === 0 ? "Free audit" : `₹${listing.priceInr.toLocaleString("en-IN")}`}
                    </p>
                    <p className="text-[10.5px] text-brand-slate">
                      {listing.freeAudit ? "Audit free · certificate included in bootcamp" : "Certificate included"}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                    Live cohort
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 border-y border-brand-navy/10 py-3 text-[11.5px] text-brand-navy">
                  <p className="flex items-center justify-between"><span className="text-brand-slate">Format</span><span className="font-semibold">Online + classroom</span></p>
                  <p className="flex items-center justify-between"><span className="text-brand-slate">Modules</span><span className="font-semibold">{listing.modules.length} ({totalLessons} lessons)</span></p>
                  <p className="flex items-center justify-between"><span className="text-brand-slate">Certificate</span><span className="font-semibold">Verifiable</span></p>
                  <p className="flex items-center justify-between"><span className="text-brand-slate">Placement cell</span><span className="font-semibold">Included</span></p>
                </div>

                {guidesoftCourse ? (
                  <Link
                    href={`/courses/${guidesoftCourse.slug}`}
                    className="mt-3 block rounded-full bg-[#0056d2] py-2.5 text-center text-[12.5px] font-bold text-white transition hover:bg-brand-navy"
                  >
                    Learn this with GuideSoft · ₹{guidesoftCourse.feeInr.toLocaleString("en-IN")}
                  </Link>
                ) : (
                  <a href="tel:+918884162999" className="mt-3 block rounded-full bg-[#0056d2] py-2.5 text-center text-[12.5px] font-bold text-white">
                    Talk to admissions
                  </a>
                )}
                <a href="tel:+918500647979" className="mt-2 block rounded-full border border-brand-navy/20 py-2 text-center text-[11px] font-bold text-brand-navy">
                  8500 64 7979 · free demo
                </a>
                {listing.sourceUrl && (
                  <p className="mt-2 break-all text-[9.5px] text-brand-slate">
                    Scraped source: <span className="font-mono">{listing.sourceUrl}</span> · engine {listing.sourceEngine}
                  </p>
                )}
              </div>

              {guidesoftCourse && (
                <div className="rounded-2xl border border-brand-navy/10 bg-brand-cream/70 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-flame">Map to a placement track</p>
                  <p className="font-display mt-1 text-[14px] font-extrabold text-brand-navy">{guidesoftCourse.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-brand-slate">
                    {guidesoftCourse.durationWeeks} weeks · {guidesoftCourse.hours} hours ·{" "}
                    {guidesoftCourse.placementRate}% placement · {guidesoftCourse.nextBatch}
                  </p>
                  <EnrollForm courseSlug={guidesoftCourse.slug} courseTitle={guidesoftCourse.title} compact />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-8 py-8 lg:grid-cols-[1.55fr_1fr]">
        <div>
          <h2 className="font-display text-xl font-extrabold text-brand-navy">Syllabus · {listing.modules.length} modules</h2>
          <p className="mt-1 text-[11.5px] text-brand-slate">
            Extracted outline{listing.sourceEngine.includes("curated") ? " curated from the Coursera-style map" : " scraped by the Firecrawl agent"} and reviewed by GuideSoft mentors.
          </p>
          <div className="mt-3 space-y-2">
            {listing.modules.map((module, index) => (
              <details key={`${module.title}-${index}`} open={index === 0} className="group rounded-xl border border-brand-navy/10 bg-white px-4 py-3 open:border-[#0056d2]/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0056d2]">
                      Module {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-[13.5px] font-bold text-brand-navy">{module.title}</span>
                  </span>
                  <span className="text-brand-slate transition group-open:rotate-45">+</span>
                </summary>
                <ul className="mt-2.5 space-y-1 border-t border-dashed border-brand-navy/10 pt-2.5">
                  {module.lessons.map((lesson) => (
                    <li key={lesson} className="flex items-start gap-2 text-[12px] text-brand-slate">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#0056d2]" />
                      {lesson}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>

          <h2 className="font-display mt-8 text-xl font-extrabold text-brand-navy">Instructors</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {listing.instructors.map((instructor) => (
              <div key={instructor.name} className="flex items-center gap-3 rounded-xl border border-brand-navy/10 bg-white p-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-navy font-display text-xs font-black text-brand-lime">
                  {instructor.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-brand-navy">{instructor.name}</p>
                  <p className="text-[10.5px] text-brand-slate">{instructor.role}</p>
                </div>
              </div>
            ))}
          </div>

          {listing.reviews.length > 0 && (
            <>
              <h2 className="font-display mt-8 text-xl font-extrabold text-brand-navy">Learner reviews</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {listing.reviews.map((review) => (
                  <div key={review.name + review.quote} className="rounded-xl border border-brand-navy/10 bg-white p-3.5">
                    <Stars rating={review.rating * 10} />
                    <p className="mt-1.5 text-[12px] leading-relaxed text-brand-navy/85">“{review.quote}”</p>
                    <p className="mt-1.5 text-[10.5px] font-semibold text-brand-slate">— {review.name}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <aside className="space-y-3">
          <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Offered by</p>
            <div className="mt-2 flex items-center gap-3">
              <PartnerMark partner={partner} size="lg" />
              <div>
                <p className="font-display text-[14px] font-extrabold text-brand-navy">{partner?.name}</p>
                <p className="text-[10.5px] text-brand-slate">{partner?.kind} · {partner?.country}</p>
              </div>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-brand-slate">{partner?.blurb}</p>
            <Link
              href={`/explore/partners/${listing.partnerSlug}`}
              className="mt-3 block rounded-full border border-brand-navy/20 py-2 text-center text-[11px] font-bold text-brand-navy hover:border-[#0056d2] hover:text-[#0056d2]"
            >
              View all {partner?.name} programs
            </Link>
          </div>

          <div className="rounded-2xl border border-brand-navy/10 bg-white p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Catalog metadata</p>
            <div className="mt-2 space-y-1 text-[11px]">
              <p className="flex justify-between gap-2"><span className="text-brand-slate">Program ID</span><span className="font-mono text-[10px] text-brand-navy">{listing.slug}</span></p>
              <p className="flex justify-between gap-2"><span className="text-brand-slate">Category</span><span className="font-semibold text-brand-navy">{category?.name}</span></p>
              <p className="flex justify-between gap-2"><span className="text-brand-slate">Source engine</span><span className="font-mono text-[10px] text-brand-navy">{listing.sourceEngine}</span></p>
              <p className="flex justify-between gap-2"><span className="text-brand-slate">Added</span><span className="text-brand-navy">{new Date(listing.createdAt).toLocaleDateString("en-IN")}</span></p>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-navy/10 bg-brand-navy p-4 text-white">
            <p className="font-display text-[15px] font-extrabold">100% assured placement support</p>
            <p className="mt-1 text-[11px] leading-relaxed text-white/60">
              Finish this program and enter the GuideSoft placement sprint: portfolio rebuild, mock panels and partner
              referrals until you have an offer.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href="tel:+918884162999" className="rounded-full bg-brand-lime px-3 py-1.5 text-[10.5px] font-bold text-brand-navy">888 4162 999</a>
              <a href="tel:+918500647979" className="rounded-full border border-white/25 px-3 py-1.5 text-[10.5px] font-bold text-white">8500 64 7979</a>
            </div>
          </div>
        </aside>
      </section>

      <section className="border-t border-brand-navy/10 bg-[#f8fafc] py-9">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-brand-navy">More in {category?.name}</h2>
            <Link href={`/explore/catalog?category=${listing.categorySlug}`} className="text-[11.5px] font-bold text-[#0056d2] underline underline-offset-4">
              See all →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProgramCard key={item.slug} listing={item} partner={partnerMap.get(item.partnerSlug)} category={categoryMap.get(item.categorySlug)} />
            ))}
          </div>
          {all.length > related.length && (
            <p className="mt-4 text-[11px] text-brand-slate">
              {all.length} total programs in the Explore catalog · updated by the Firecrawl agent fleet.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
