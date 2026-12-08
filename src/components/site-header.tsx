"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Logo } from "@/components/logo";

const nav = [
  { href: "/#roadmap", label: "Roadmap" },
  { href: "/explore", label: "Explore" },
  { href: "/courses", label: "Programs" },
  { href: "/agents", label: "AI Agents" },
  { href: "/scrape", label: "Scrape" },
  { href: "/pipeline", label: "CI/CD" },
  { href: "/copilot", label: "Copilot" },
  { href: "/dashboard", label: "Ops" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Close the mobile drawer whenever the route changes. Adjusting state during
  // render (instead of in an effect) avoids the extra cascading render.
  const [renderedPath, setRenderedPath] = useState(pathname);

  if (renderedPath !== pathname) {
    setRenderedPath(pathname);
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-brand-navy text-[11px] text-white/80">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <div className="flex items-center gap-4 overflow-hidden">
            <a href="https://www.guideitsol.com" className="hidden shrink-0 font-semibold tracking-wide hover:text-brand-lime sm:block">
              www.guideitsol.com
            </a>
            <a href="mailto:info@guideitsol.com" className="shrink-0 hover:text-brand-lime">
              info@guideitsol.com
            </a>
            <span className="hidden items-center gap-1.5 text-brand-lime md:flex">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-brand-lime" />
              Admissions open · Online &amp; Classroom · Hyderabad
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3 font-semibold">
            <a href="tel:+918884162999" className="hover:text-brand-lime">
              888 4162 999
            </a>
            <span className="text-white/25">/</span>
            <a href="tel:+918500647979" className="hover:text-brand-lime">
              8500 64 7979
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-brand-navy/10 bg-brand-cream/90 backdrop-blur-xl">
        <div className="container-x flex h-[68px] items-center justify-between gap-6">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${
                    active
                      ? "bg-brand-navy text-brand-lime"
                      : "text-brand-navy/75 hover:bg-brand-navy/[0.06] hover:text-brand-navy"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/copilot"
              className="hidden items-center gap-2 rounded-full border border-brand-navy/15 px-4 py-2 text-[13px] font-semibold text-brand-navy transition hover:border-brand-navy/40 md:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-flame" />
              Ask Copilot
            </Link>
            <Link
              href="/courses"
              className="rounded-full bg-brand-navy px-4 py-2.5 text-[13px] font-bold text-white shadow-sm transition hover:bg-brand-navy-soft"
            >
              Book free demo
            </Link>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label="Toggle navigation"
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center rounded-full border border-brand-navy/15 text-brand-navy lg:hidden"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {open && (
          <motion.div
            key="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
            className="overflow-hidden border-t border-brand-navy/10 bg-brand-cream lg:hidden"
          >
            <div className="container-x grid gap-1 py-3">
              {nav.map((item, index) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: 0.04 * index }}
                >
                  <Link
                    href={item.href}
                    className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-navy hover:bg-brand-navy/[0.06]"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-brand-navy/10 pt-3 text-xs font-semibold text-brand-navy">
                <a href="tel:+918884162999" className="rounded-lg bg-white px-3 py-2 text-center">
                  888 4162 999
                </a>
                <a href="tel:+918500647979" className="rounded-lg bg-white px-3 py-2 text-center">
                  8500 64 7979
                </a>
              </div>
            </div>
          </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
