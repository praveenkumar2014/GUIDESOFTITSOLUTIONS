"use client";

import { useState } from "react";
import type { Enrollment } from "@/db/schema";
import { StatusPill } from "@/components/ui";

const statuses = ["new", "contacted", "enrolled"] as const;

export function EnrollmentTable({ enrollments }: { enrollments: Enrollment[] }) {
  const [rows, setRows] = useState(enrollments);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "new" | "contacted" | "enrolled">("all");

  async function updateStatus(id: number, status: string) {
    setBusyId(id);
    setError(null);
    const previous = rows;
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, status } : row)));
    try {
      const response = await fetch(`/api/enrollments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json()) as { ok: boolean; error?: string };
      if (!data.ok) throw new Error(data.error ?? "Update failed");
    } catch (err) {
      setRows(previous);
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  const visible = filter === "all" ? rows : rows.filter((row) => row.status === filter);

  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-navy/10 px-4 py-3">
        <div>
          <p className="font-display text-sm font-extrabold text-brand-navy">Enrollment pipeline</p>
          <p className="text-[10.5px] text-brand-slate">Leads captured from the catalog — update status inline.</p>
        </div>
        <div className="flex flex-wrap gap-1">
          {(["all", ...statuses] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize transition ${
                filter === item ? "bg-brand-navy text-brand-lime" : "bg-brand-cream text-brand-slate hover:bg-brand-navy/10"
              }`}
            >
              {item}
              {item !== "all" && ` · ${rows.filter((row) => row.status === item).length}`}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mx-4 mt-3 rounded-lg bg-brand-flame/10 px-3 py-2 text-[11px] font-semibold text-brand-flame">{error}</p>}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left">
          <thead>
            <tr className="border-b border-brand-navy/10 text-[9px] font-bold uppercase tracking-[0.12em] text-brand-slate">
              <th className="px-4 py-2">Learner</th>
              <th className="px-4 py-2">Program</th>
              <th className="px-4 py-2">Batch</th>
              <th className="px-4 py-2">Source</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-navy/[0.07]">
            {visible.map((row) => (
              <tr key={row.id} className="align-middle hover:bg-brand-cream/50">
                <td className="px-4 py-2.5">
                  <p className="text-[12px] font-bold text-brand-navy">{row.name}</p>
                  <p className="text-[10px] text-brand-slate">{row.phone} · {row.experience}</p>
                </td>
                <td className="max-w-[190px] px-4 py-2.5">
                  <p className="truncate text-[11.5px] font-semibold text-brand-navy">{row.courseTitle}</p>
                  <p className="text-[10px] text-brand-slate">{row.goal}</p>
                </td>
                <td className="px-4 py-2.5 text-[11px] text-brand-navy">
                  {row.batch}
                  <span className="block text-[10px] text-brand-slate">{row.mode}</span>
                </td>
                <td className="px-4 py-2.5 text-[10px] text-brand-slate">{row.source}</td>
                <td className="px-4 py-2.5"><StatusPill status={row.status} /></td>
                <td className="px-4 py-2.5">
                  <select
                    value={row.status}
                    disabled={busyId === row.id}
                    onChange={(event) => updateStatus(row.id, event.target.value)}
                    className="rounded-lg border border-brand-navy/15 bg-white px-2 py-1 text-[10.5px] font-semibold text-brand-navy outline-none focus:border-brand-navy/50 disabled:opacity-50"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-brand-slate">
                  No enrollments in this state yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
