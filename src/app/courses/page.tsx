import Link from "next/link";
import { getCourses, getStats, getTracks } from "@/lib/data";
import { CourseExplorer } from "@/components/course-explorer";
import { Tag } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Programs · GuideSoft IT Training",
  description:
    "Browse 24+ instructor-led programs: AI agents, full-stack, cloud & DevOps, QA automation, SAP and design — online and classroom.",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [courses, tracks, stats] = await Promise.all([getCourses(), getTracks(), getStats()]);
  const hydratedCourses = params.track
    ? courses.filter((course) => course.trackSlug === params.track)
    : courses;

  return (
    <main>
      <section className="relative overflow-hidden bg-brand-navy py-12 text-white">
        <div className="navy-grid absolute inset-0" />
        <div className="absolute -right-24 top-0 h-64 w-64 rounded-full bg-brand-lime/10 blur-3xl" />
        <div className="container-x relative">
          <nav className="flex items-center gap-2 text-[11px] font-semibold text-white/45">
            <Link href="/" className="hover:text-brand-lime">
              Home
            </Link>
            <span>/</span>
            <span className="text-white/80">Programs</span>
          </nav>
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-brand-lime">Live catalog · updated by browser agents</p>
              <h1 className="font-display mt-2 text-4xl font-black leading-[0.98] sm:text-5xl">
                Training for the
                <br />
                <span className="text-brand-lime">AI-era IT job.</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65">
                {stats.courses} programs across 6 tracks. Every syllabus is refreshed against live vendor
                documentation, and every program includes placement support.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "100%", label: "Placement support" },
                { value: `${stats.courses}`, label: "Programs" },
                { value: "2", label: "Delivery modes" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2.5">
                  <p className="font-display text-lg font-extrabold text-brand-lime">{item.value}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-white/50">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Tag tone="navy">Filter the live catalog</Tag>
          <span className="text-[11px] text-brand-slate">
            Results update instantly from PostgreSQL — add a track, level or mode.
          </span>
        </div>
        <CourseExplorer
          initialCourses={hydratedCourses}
          tracks={tracks}
          initialTrack={params.track ?? "all"}
          initialQuery={params.q ?? ""}
        />

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl bg-brand-navy px-6 py-6 text-white sm:flex-row">
          <div>
            <p className="font-display text-xl font-extrabold">Not sure which program fits your background?</p>
            <p className="mt-1 text-[13px] text-white/60">
              The copilot reads the live catalog and builds a plan around your experience and target role.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/copilot" className="rounded-full bg-brand-lime px-5 py-2.5 text-xs font-black uppercase tracking-wider text-brand-navy">
              Ask copilot
            </Link>
            <a href="tel:+918884162999" className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white">
              Call admissions
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
