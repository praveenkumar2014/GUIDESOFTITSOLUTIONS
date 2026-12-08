import Link from "next/link";
import { Logo } from "@/components/logo";

const columns = [
  {
    title: "Platform",
    links: [
      { href: "/explore", label: "Explore marketplace" },
      { href: "/explore/catalog", label: "Course catalog" },
      { href: "/courses", label: "Live programs" },
      { href: "/scrape", label: "Firecrawl scrape console" },
      { href: "/agents", label: "Browser & LLM agents" },
      { href: "/pipeline", label: "CI/CD pipelines" },
      { href: "/copilot", label: "AI copilot" },
      { href: "/dashboard", label: "Ops dashboard" },
    ],
  },
  {
    title: "Skills",
    links: [
      { href: "/courses?track=ai-data", label: "AI & AI agents" },
      { href: "/courses?track=full-stack", label: "Full-stack engineering" },
      { href: "/courses?track=cloud-devops", label: "Cloud & DevOps" },
      { href: "/courses?track=qa-automation", label: "QA automation" },
      { href: "/courses?track=enterprise-sap", label: "SAP & enterprise" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-brand-navy text-white">
      <div className="navy-grid absolute inset-0 opacity-60" />
      <div className="container-x relative py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo theme="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              GuideSoft is an IT solutions and training center running 100% assured placement through IT software
              trainings — now AI-native, with browser agents and automated delivery.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Online", "Classroom", "Corporate", "Placement support"].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/70"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="eyebrow text-brand-lime">{column.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/65">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="transition hover:text-brand-lime">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="eyebrow text-brand-lime">Talk to admissions</h3>
            <p className="mt-4 text-sm text-white/60">Mon–Sat, 9:30am – 7:00pm IST</p>
            <a href="tel:+918884162999" className="font-display mt-2 block text-2xl font-extrabold tracking-tight text-white">
              888 4162 999
            </a>
            <a href="tel:+918500647979" className="font-display block text-2xl font-extrabold tracking-tight text-brand-lime">
              8500 64 7979
            </a>
            <a
              href="mailto:info@guideitsol.com"
              className="mt-3 inline-block text-sm font-semibold text-white/75 underline decoration-brand-lime/60 decoration-2 underline-offset-4 hover:text-white"
            >
              info@guideitsol.com
            </a>
            <Link
              href="/courses"
              className="mt-5 flex items-center justify-center rounded-full bg-brand-lime px-5 py-3 text-sm font-bold text-brand-navy transition hover:bg-white"
            >
              Book a free demo class
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} GuideSoft IT Solutions &amp; Training Center. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>AI agent runtime: operational</span>
            <span className="hidden h-3 w-px bg-white/15 sm:block" />
            <span>Built with Next.js · PostgreSQL · LLM SDK · GitHub Actions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
