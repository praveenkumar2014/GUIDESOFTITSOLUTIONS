import Link from "next/link";

export function Logo({ theme = "dark", compact = false }: { theme?: "dark" | "light"; compact?: boolean }) {
  const primary = theme === "dark" ? "text-brand-navy" : "text-white";
  const softColor = theme === "dark" ? "#0b1f38" : "#c9fa4b";

  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="GuideSoft home">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border-[2.5px] border-current" style={{ color: softColor }}>
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="16" cy="16" r="11" opacity="0.85" />
          <path d="M5 16h22" opacity="0.8" />
          <path d="M16 5c4 3.4 4 18.2 0 22-4-3.8-4-18.6 0-22Z" opacity="0.8" />
          <path d="M11 11h11v11" strokeWidth="2.6" />
        </svg>
      </span>
      <span className="flex items-baseline leading-none">
        <span className={`font-display text-[1.45rem] font-extrabold tracking-tight ${primary}`}>GUIDE</span>
        <span className="ml-1 rounded-[4px] bg-brand-navy px-1.5 py-1 font-display text-[1.15rem] font-extrabold tracking-tight text-brand-lime">
          SOFT
        </span>
      </span>
      {!compact && (
        <span className="ml-1 hidden flex-col text-[8.5px] font-bold uppercase leading-[1.35] tracking-[0.16em] text-brand-slate lg:flex">
          IT Solutions
          <span>Training Center</span>
        </span>
      )}
    </Link>
  );
}
