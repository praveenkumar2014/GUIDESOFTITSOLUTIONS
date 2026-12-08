# Dynamic AI Learning Platform — GuideSoft IT Solutions

A Next.js 16 + React 19 + Drizzle/PostgreSQL platform for the GuideSoft IT
Solutions learning business: program catalog, AI agent console, scraping and
CI/CD pipeline consoles, an AI copilot and the ops dashboard.

The original upload was a single archive (`dynamic-ai-learning-platform.zip`);
it has been unzipped into this repository, so the project can be developed,
built and deployed directly from the checkout.

## Getting started

```bash
npm install                 # install dependencies
cp .env.example .env.local  # set DATABASE_URL (and optional API keys)
npm run db:push             # create the schema in your Postgres database
npm run dev                 # http://localhost:3000
```

No Postgres installed locally? `npm run db:dev` starts a PGlite-backed
Postgres-compatible server on `127.0.0.1:5432` (same `DATABASE_URL` as above),
so you only need two terminals: `npm run db:dev` and `npm run dev`.

The first request seeds the database automatically (`ensureSeeded()`), and the
seed is idempotent, so pages are never empty on a fresh database.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (flat config, Next core-web-vitals) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:dev` | Dev-only PGlite Postgres server on port 5432 |
| `npm run db:push` | Push the Drizzle schema to Postgres |
| `npm run db:studio` | Open Drizzle Studio |

## Motion & responsive system

The landing page uses a small Framer Motion kit (`src/components/motion.tsx`):

- `Reveal` / `Stagger` / `StaggerItem` — scroll-triggered entrance animations, fired once per section.
- `CountUp` — animated statistics that count up when scrolled into view.
- `ScrollProgress` — sticky scroll-progress bar on the home page.

Every primitive short-circuits when the visitor prefers reduced motion, and
`globals.css` disables the CSS marquee/float/pulse animations under the same
media query. Layout is mobile-first: fluid `clamp()` headline sizes, 2-column
stat grids from 320px, a snapping card row utility (`.snap-row`) and the
mobile nav animates open/closed with `AnimatePresence`.

### Roadmap phases

`src/components/phase-roadmap.tsx` holds the public roadmap (phases 01–06) with
per-phase status, deliverables and exit metrics. Update the `phases` array to
move a phase forward — the home page section and stats read from it.

## Environment variables

- `DATABASE_URL` (required) — Postgres connection string.
- `OPENAI_API_KEY` / `LLM_API_KEY` (optional) — enables live Copilot and agent answers; without
  a key the app falls back to catalog-grounded canned responses.
- `FIRECRAWL_API_KEY` (optional) — enables live scraping in the Scrape/Explore consoles.

## Project layout

```
scripts/       dev-only PGlite Postgres server
src/app        routes (pages + API handlers)
src/components UI components (client-side consoles)
src/db         Drizzle schema, seed data and seeding logic
src/lib        data access, agent/pipeline runners, Firecrawl bridge
```

## Deployment notes

- `drizzle.config.json` points at `DATABASE_URL` for `drizzle-kit`; it currently
  hardcodes the local dev URL — set it from the environment for other targets.
- Node.js 20+ is required (Next.js 16).
