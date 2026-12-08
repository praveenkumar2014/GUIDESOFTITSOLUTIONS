import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourseBySlug, getRelatedCourses, getTracks } from "@/lib/data";
import { CourseCard, Tag } from "@/components/ui";
import { EnrollForm } from "@/components/enroll-form";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Program not found · GuideSoft" };
  return {
    title: `${course.title} · GuideSoft IT Training`,
    description: `${course.summary} ${course.durationWeeks} weeks, ${course.hours} hours, ₹${course.feeInr.toLocaleString("en-IN")}. Online & classroom batches in Hyderabad.`,
  };
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const [related, tracks] = await Promise.all([getRelatedCourses(course.trackSlug, course.slug), getTracks()]);
  const track = tracks.find((item) => item.slug === course.trackSlug);

  return (
    <main>
      <section className="relative overflow-hidden border-b border-brand-navy/10 bg-white py-10">
        <div className="dot-grid absolute inset-0 opacity-30" />
        <div className="container-x relative">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-brand-slate">
            <Link href="/" className="hover:text-brand-navy">
              Home
            </Link>
            <span>/</span>
            <Link href="/courses" className="hover:text-brand-navy">
              Programs
            </Link>
            <span>/</span>
            <Link href={`/courses?track=${course.trackSlug}`} className="hover:text-brand-navy">
              {track?.name ?? course.trackSlug}
            </Link>
            <span>/</span>
            <span className="text-brand-navy">{course.title}</span>
          </nav>

          <div className="mt-5 grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Tag tone="navy">{track?.name ?? course.trackSlug}</Tag>
                <Tag tone="slate">{course.level}</Tag>
                {course.badge && <Tag tone="flame">{course.badge}</Tag>}
              </div>
              <h1 className="font-display mt-3 text-3xl font-black leading-[1.02] text-brand-navy sm:text-[2.7rem]">
                {course.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-slate">{course.summary}</p>

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
                {[
                  { label: "Duration", value: `${course.durationWeeks} weeks` },
                  { label: "Effort", value: `${course.hours} hours` },
                  { label: "Mode", value: course.mode },
                  { label: "Next batch", value: course.nextBatch },
                  { label: "Placement", value: `${course.placementRate}% placed` },
                  { label: "Rating", value: `${(course.rating / 10).toFixed(1)} / 5 · ${course.learners.toLocaleString("en-IN")} learners` },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-brand-slate/70">{item.label}</p>
                    <p className="text-[13px] font-bold text-brand-navy">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-brand-navy/10 bg-brand-cream p-4 sm:p-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Program fee</p>
                  <p className="font-display text-3xl font-black text-brand-navy">₹{course.feeInr.toLocaleString("en-IN")}</p>
                </div>
                <div className="text-right">
                  <p className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Seats open
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-brand-slate">3 instalments available</p>
                </div>
              </div>
              <div className="mt-4 border-t border-brand-navy/10 pt-4">
                <p className="font-display mb-3 text-sm font-extrabold text-brand-navy">Reserve your seat</p>
                <EnrollForm courseSlug={course.slug} courseTitle={course.title} compact />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a href="tel:+918884162999" className="rounded-lg bg-white px-3 py-2 text-center text-[11px] font-bold text-brand-navy">
                  888 4162 999
                </a>
                <a href="tel:+918500647979" className="rounded-lg bg-white px-3 py-2 text-center text-[11px] font-bold text-brand-navy">
                  8500 64 7979
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-10 py-10 lg:grid-cols-[1.55fr_1fr]">
        <div>
          <h2 className="font-display text-xl font-extrabold text-brand-navy">What you will be able to do</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {course.outcomes.map((outcome) => (
              <div key={outcome} className="flex items-start gap-2.5 rounded-xl border border-brand-navy/10 bg-white p-3">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-lime text-[9px] font-black text-brand-navy">
                  ✓
                </span>
                <p className="text-[12.5px] leading-relaxed text-brand-navy">{outcome}</p>
              </div>
            ))}
          </div>

          <h2 className="font-display mt-9 text-xl font-extrabold text-brand-navy">Curriculum</h2>
          <p className="mt-1 text-xs text-brand-slate">
            Module topics are auto-refreshed by our browser agents when the upstream docs change.
          </p>
          <div className="mt-4 space-y-2.5">
            {course.syllabus.map((module, index) => (
              <details
                key={module.week + module.title}
                open={index === 0}
                className="group rounded-xl border border-brand-navy/10 bg-white px-4 py-3 open:border-brand-navy/25"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-flame">
                      Module {module.week}
                    </span>
                    <span className="font-display text-sm font-bold text-brand-navy">{module.title}</span>
                  </div>
                  <span className="text-brand-slate transition group-open:rotate-45">+</span>
                </summary>
                <ul className="mt-3 space-y-1.5 border-t border-dashed border-brand-navy/10 pt-3">
                  {module.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2 text-[12.5px] text-brand-slate">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-lime-deep" />
                      {topic}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>

          <h2 className="font-display mt-9 text-xl font-extrabold text-brand-navy">Tools &amp; stack you will use</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-brand-navy/10 bg-white p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {course.skills.map((skill) => (
                  <span key={skill} className="rounded-md bg-brand-lime/40 px-2 py-1 text-[11px] font-semibold text-brand-navy">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-brand-navy/10 bg-white p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Platform stack</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {course.stack.map((tool) => (
                  <span key={tool} className="rounded-md bg-brand-cream px-2 py-1 text-[11px] font-semibold text-brand-navy/80">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-brand-navy/10 bg-brand-navy p-5 text-white">
            <p className="eyebrow text-brand-lime">Full enrollment</p>
            <p className="font-display mt-2 text-lg font-extrabold">Talk to a human first</p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">
              Share your background and we will confirm whether this is the right program — or recommend a better fit
              with the copilot.
            </p>
            <div className="mt-4">
              <EnrollForm courseSlug={course.slug} courseTitle={course.title} />
            </div>
          </div>

          <div className="rounded-2xl border border-brand-navy/10 bg-white p-5">
            <p className="font-display text-sm font-extrabold text-brand-navy">How every batch works</p>
            <ul className="mt-3 space-y-2 text-[12px] text-brand-slate">
              {[
                "Live sessions + recordings + lab tasks",
                "Weekly 1:1 mentor review of your code",
                "Capstone deployed through a CI/CD pipeline",
                "Mock interviews scored by our AI rubric",
                "Placement cell support until offer",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-brand-flame">→</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="border-t border-brand-navy/10 bg-white py-12">
          <div className="container-x">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-brand-flame">Continue in this track</p>
                <h2 className="font-display mt-1 text-2xl font-extrabold text-brand-navy">Other programs in {track?.name}</h2>
              </div>
              <Link href={`/courses?track=${course.trackSlug}`} className="text-xs font-bold text-brand-navy underline decoration-brand-lime decoration-2 underline-offset-4">
                See track
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <CourseCard key={item.slug} course={item} trackName={track?.name} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
