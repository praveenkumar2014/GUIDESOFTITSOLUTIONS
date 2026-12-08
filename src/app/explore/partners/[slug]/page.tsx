import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getListingsByPartner,
  getMarketplaceMeta,
  getPartnerBySlug,
} from "@/lib/marketplace";
import { ExploreNav, PartnerMark, ProgramCard, Stars } from "@/components/explore/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const partner = await getPartnerBySlug(slug);
  if (!partner) return { title: "Partner not found · GuideSoft Explore" };
  return { title: `${partner.name} programs · GuideSoft Explore`, description: partner.blurb };
}

export default async function PartnerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const partner = await getPartnerBySlug(slug);
  if (!partner) notFound();

  const [programs, meta] = await Promise.all([getListingsByPartner(slug), getMarketplaceMeta()]);
  const categoryMap = new Map(meta.categories.map((category) => [category.slug, category]));
  const partnerMap = new Map(meta.partners.map((item) => [item.slug, item]));
  const learners = programs.reduce((sum, program) => sum + program.learners, 0);
  const categories = [...new Set(programs.map((program) => program.categorySlug))];

  return (
    <main>
      <ExploreNav active="" />

      <section className="border-b border-brand-navy/10 bg-white py-8">
        <div className="container-x">
          <nav className="flex items-center gap-2 text-[11px] font-semibold text-brand-slate">
            <Link href="/explore" className="hover:text-[#0056d2]">Explore</Link>
            <span>/</span>
            <span className="text-brand-navy">Partners</span>
            <span>/</span>
            <span className="text-brand-navy">{partner.name}</span>
          </nav>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <PartnerMark partner={partner} size="lg" />
            <div>
              <h1 className="font-display text-3xl font-black leading-tight text-brand-navy">{partner.name}</h1>
              <p className="mt-1 max-w-2xl text-[13px] text-brand-slate">{partner.blurb}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-brand-slate">
                <span className="capitalize">{partner.kind}</span>
                <span className="h-3 w-px bg-brand-navy/15" />
                <span>{partner.country}</span>
                <span className="h-3 w-px bg-brand-navy/15" />
                <span>{programs.length} programs</span>
                <span className="h-3 w-px bg-brand-navy/15" />
                <span>{(learners / 1000).toFixed(0)}k learners</span>
                <span className="h-3 w-px bg-brand-navy/15" />
                <Stars rating={partner.rating} />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {categories.map((categorySlug) => (
              <Link
                key={categorySlug}
                href={`/explore/catalog?category=${categorySlug}&partner=${partner.slug}`}
                className="rounded-full border border-brand-navy/15 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-brand-navy hover:border-[#0056d2] hover:text-[#0056d2]"
              >
                {categoryMap.get(categorySlug)?.name ?? categorySlug}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-xl font-extrabold text-brand-navy">Programs from {partner.name}</h2>
          <Link href="/explore/catalog" className="text-[11.5px] font-bold text-[#0056d2] underline underline-offset-4">
            Browse all programs →
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => (
            <ProgramCard
              key={program.slug}
              listing={program}
              partner={partnerMap.get(program.partnerSlug)}
              category={categoryMap.get(program.categorySlug)}
            />
          ))}
        </div>
        {programs.length === 0 && (
          <p className="mt-4 text-sm text-brand-slate">No programs imported for this partner yet.</p>
        )}
      </section>
    </main>
  );
}
