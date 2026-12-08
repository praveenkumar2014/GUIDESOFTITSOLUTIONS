import Link from "next/link";
import type { ReactNode } from "react";
import type { Category, Listing, Partner } from "@/db/schema";

export const kindLabel: Record<string, string> = {
  course: "Course",
  specialization: "Specialization",
  "professional-certificate": "Professional Certificate",
  degree: "Degree",
};

export function PartnerMark({ partner, size = "md" }: { partner?: Partner; size?: "sm" | "md" | "lg" }) {
  const dims = size === "sm" ? "h-7 w-7 text-[10px]" : size === "lg" ? "h-14 w-14 text-lg" : "h-10 w-10 text-xs";
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-display font-black tracking-tight ${dims}`}
      style={{ backgroundColor: partner?.color ?? "#0b1f38", color: partner?.fg ?? "#c9fa4b" }}
      aria-hidden
    >
      {partner?.monogram ?? "GS"}
    </span>
  );
}

export function Stars({ rating }: { rating: number }) {
  const value = rating / 10;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600">
      <span aria-hidden className="tracking-tight">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= Math.round(value) ? "text-amber-500" : "text-amber-500/30"}>
            ★
          </span>
        ))}
      </span>
      <span className="text-brand-navy">{value.toFixed(1)}</span>
    </span>
  );
}

export function ProgramCard({
  listing,
  partner,
  category,
}: {
  listing: Listing;
  partner?: Partner;
  category?: Category;
}) {
  return (
    <Link
      href={`/explore/programs/${listing.slug}`}
      className="card-hover group flex h-full flex-col overflow-hidden rounded-xl border border-brand-navy/10 bg-white"
    >
      <div className="relative flex h-28 items-end justify-between overflow-hidden px-4 pb-3 pt-4" style={{ background: `linear-gradient(135deg, ${partner?.color ?? "#0b1f38"}1f, ${category?.color ?? "#0b1f38"}14)` }}>
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: `radial-gradient(${category?.color ?? "#0b1f38"} 1px, transparent 1px)`, backgroundSize: "14px 14px" }} />
        <PartnerMark partner={partner} size="lg" />
        <span className="relative rounded-full bg-white/85 px-2.5 py-1 text-[9.5px] font-black uppercase tracking-[0.1em] text-brand-navy">
          {kindLabel[listing.kind] ?? listing.kind}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-brand-slate">{partner?.name ?? listing.partnerSlug}</p>
        <h3 className="font-display mt-1.5 text-[15px] font-extrabold leading-snug text-brand-navy group-hover:text-[#0056d2]">
          {listing.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-brand-slate">{listing.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <Stars rating={listing.rating} />
          <span className="text-[10.5px] text-brand-slate">
            ({listing.reviewCount >= 1000 ? `${(listing.reviewCount / 1000).toFixed(0)}k` : listing.reviewCount} reviews)
          </span>
          <span className="text-[10.5px] text-brand-slate">
            · {listing.learners >= 1000000 ? `${(listing.learners / 1000000).toFixed(1)}M` : `${Math.round(listing.learners / 1000)}k`} learners
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {listing.skills.slice(0, 3).map((skill) => (
            <span key={skill} className="rounded-md bg-brand-cream px-1.5 py-0.5 text-[9.5px] font-semibold text-brand-navy/70">
              {skill}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-brand-navy/[0.08] pt-2.5 text-[10.5px] font-semibold text-brand-slate">
          <span>{listing.level}</span>
          <span>
            {listing.weeks} wks · {listing.durationHours} hrs
          </span>
          <span className={listing.priceInr === 0 ? "text-emerald-600" : "text-brand-navy"}>
            {listing.priceInr === 0 ? "Free audit" : `₹${listing.priceInr.toLocaleString("en-IN")}`}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function CategoryTile({ category, count }: { category: Category; count: number }) {
  return (
    <Link
      href={`/explore/catalog?category=${category.slug}`}
      className="card-hover group flex items-start gap-3 rounded-xl border border-brand-navy/10 bg-white p-3.5"
    >
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg font-display text-sm font-black text-white"
        style={{ backgroundColor: category.color }}
      >
        {category.icon}
      </span>
      <div className="min-w-0">
        <p className="text-[12.5px] font-extrabold leading-tight text-brand-navy group-hover:text-[#0056d2]">{category.name}</p>
        <p className="mt-0.5 line-clamp-1 text-[10.5px] text-brand-slate">{category.blurb}</p>
        <p className="mt-1 text-[9.5px] font-bold uppercase tracking-wider text-brand-slate/70">{count} programs</p>
      </div>
    </Link>
  );
}

export function ExploreNav({ active }: { active: string }) {
  const links = [
    { href: "/explore", label: "Explore home" },
    { href: "/explore/catalog", label: "All programs" },
    { href: "/explore/catalog?kind=professional-certificate", label: "Certificates" },
    { href: "/explore/catalog?category=ai", label: "AI" },
    { href: "/scrape", label: "Scrape console" },
  ];
  return (
    <div className="border-b border-brand-navy/10 bg-white">
      <div className="container-x flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded bg-[#0056d2] px-2 py-1 font-display text-[10px] font-black uppercase tracking-[0.14em] text-white">
            Explore
          </span>
          <span className="text-[11px] font-semibold text-brand-slate">GuideSoft marketplace</span>
        </div>
        <div className="flex items-center gap-3">
          <form action="/explore/catalog" method="get" className="relative hidden flex-1 sm:block lg:w-72">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-slate">
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="9" r="6" />
                <path d="M14 14l4 4" />
              </svg>
            </span>
            <input
              name="q"
              placeholder="What do you want to learn?"
              className="w-full rounded-full border border-brand-navy/20 bg-white py-2 pl-9 pr-3 text-[12px] outline-none focus:border-[#0056d2]"
            />
          </form>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  active === link.label
                    ? "bg-[#0056d2] text-white"
                    : "text-brand-navy/70 hover:bg-brand-navy/[0.06] hover:text-brand-navy"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

export function ExploreShell({
  title,
  eyebrow,
  description,
  action,
  children,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-white">
      <div className="container-x py-9">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {eyebrow && <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0056d2]">{eyebrow}</p>}
            <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-brand-navy sm:text-[1.75rem]">{title}</h2>
            {description && <p className="mt-1.5 text-[12.5px] leading-relaxed text-brand-slate">{description}</p>}
          </div>
          {action}
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}
