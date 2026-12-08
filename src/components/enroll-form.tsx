"use client";

import { useState } from "react";

type Props = {
  courseSlug: string;
  courseTitle: string;
  compact?: boolean;
};

const experienceOptions = ["Fresher", "0–2 years", "2–5 years", "5+ years"];
const goalOptions = ["Placement", "Career switch", "Upskill", "Certification"];

export function EnrollForm({ courseSlug, courseTitle, compact = false }: Props) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    mode: "Online",
    batch: "Weekday",
    experience: "Fresher",
    goal: "Placement",
    notes: "",
  });

  const update = (key: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, courseSlug, source: "website · course detail" }),
      });
      const data = (await response.json()) as { ok: boolean; error?: string };
      if (!data.ok) throw new Error(data.error ?? "Could not submit the request.");
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-emerald-600 text-lg text-white">✓</span>
        <p className="font-display mt-3 text-lg font-extrabold text-brand-navy">Seat request received</p>
        <p className="mt-1 text-[13px] leading-relaxed text-brand-slate">
          Admissions will call <strong className="text-brand-navy">{form.phone}</strong> within one working hour about{" "}
          {courseTitle}. Your demo class is free.
        </p>
        <div className="mt-4 rounded-xl bg-white px-3 py-2 text-[11px] font-semibold text-brand-slate">
          Prefer to talk now? Call{" "}
          <a href="tel:+918884162999" className="text-brand-flame underline underline-offset-2">
            888 4162 999
          </a>
        </div>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setForm((prev) => ({ ...prev, name: "", email: "", phone: "", notes: "" }));
          }}
          className="mt-3 text-[11px] font-bold text-brand-navy underline underline-offset-2"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Full name</span>
          <input
            required
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Your name"
            className="w-full rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Mobile</span>
          <input
            required
            inputMode="tel"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="10-digit number"
            className="w-full rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Email</span>
        <input
          required
          type="email"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
        />
      </label>

      <div className="grid grid-cols-2 gap-2.5">
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Mode</span>
          <select
            value={form.mode}
            onChange={(event) => update("mode", event.target.value)}
            className="w-full rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
          >
            <option>Online</option>
            <option>Classroom</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Batch</span>
          <select
            value={form.batch}
            onChange={(event) => update("batch", event.target.value)}
            className="w-full rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
          >
            <option>Weekday</option>
            <option>Weekend</option>
            <option>Fast-track</option>
          </select>
        </label>
      </div>

      {!compact && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Experience</span>
              <select
                value={form.experience}
                onChange={(event) => update("experience", event.target.value)}
                className="w-full rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
              >
                {experienceOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">Goal</span>
              <select
                value={form.goal}
                onChange={(event) => update("goal", event.target.value)}
                className="w-full rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
              >
                {goalOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-slate">
              Anything we should know? (optional)
            </span>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(event) => update("notes", event.target.value)}
              placeholder="Current role, preferred timings, EMI question…"
              className="w-full resize-none rounded-lg border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy/50"
            />
          </label>
        </>
      )}

      {error && <p className="rounded-lg bg-brand-flame/10 px-3 py-2 text-xs font-semibold text-brand-flame">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-brand-flame px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-navy disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Reserving your seat…" : "Book free demo + reserve seat"}
      </button>
      <p className="text-center text-[10px] text-brand-slate">
        No payment now · admissions calls within 1 working hour · 888 4162 999
      </p>
    </form>
  );
}
