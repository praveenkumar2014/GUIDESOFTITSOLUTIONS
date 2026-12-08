import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type SyllabusModule = {
  week: string;
  title: string;
  topics: string[];
};

export type AgentStep = {
  label: string;
  detail: string;
  ms: number;
};

export type PipelineStage = {
  name: string;
  status: "success" | "failed" | "skipped";
  ms: number;
  log: string;
};

export const tracks = pgTable("tracks", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  eyebrow: text("eyebrow").notNull(),
  blurb: text("blurb").notNull(),
  accent: text("accent").notNull().default("lime"),
  icon: text("icon").notNull().default("spark"),
  sort: integer("sort").notNull().default(0),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  trackSlug: text("track_slug").notNull(),
  level: text("level").notNull(),
  mode: text("mode").notNull().default("Online & Classroom"),
  durationWeeks: integer("duration_weeks").notNull().default(12),
  hours: integer("hours").notNull().default(80),
  feeInr: integer("fee_inr").notNull().default(24000),
  rating: integer("rating").notNull().default(48),
  learners: integer("learners").notNull().default(1200),
  placementRate: integer("placement_rate").notNull().default(96),
  badge: text("badge"),
  summary: text("summary").notNull(),
  outcomes: jsonb("outcomes").$type<string[]>().notNull().default([]),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  stack: jsonb("stack").$type<string[]>().notNull().default([]),
  syllabus: jsonb("syllabus").$type<SyllabusModule[]>().notNull().default([]),
  nextBatch: text("next_batch").notNull().default("Next Monday"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  courseSlug: text("course_slug").notNull(),
  courseTitle: text("course_title").notNull(),
  mode: text("mode").notNull().default("Online"),
  batch: text("batch").notNull().default("Weekday"),
  experience: text("experience").notNull().default("Fresher"),
  goal: text("goal").notNull().default("Placement"),
  notes: text("notes"),
  status: text("status").notNull().default("new"),
  source: text("source").notNull().default("website"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const agents = pgTable("agents", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  kind: text("kind").notNull().default("browser"),
  engine: text("engine").notNull(),
  model: text("model"),
  description: text("description").notNull(),
  status: text("status").notNull().default("online"),
  capabilities: jsonb("capabilities").$type<string[]>().notNull().default([]),
  runs: integer("runs").notNull().default(0),
  successRate: integer("success_rate").notNull().default(97),
  avgMs: integer("avg_ms").notNull().default(2400),
  lastRunAt: timestamp("last_run_at", { withTimezone: true }),
});

export const agentTasks = pgTable("agent_tasks", {
  id: serial("id").primaryKey(),
  agentSlug: text("agent_slug").notNull(),
  objective: text("objective").notNull(),
  target: text("target"),
  status: text("status").notNull().default("success"),
  steps: jsonb("steps").$type<AgentStep[]>().notNull().default([]),
  summary: text("summary").notNull(),
  tokens: integer("tokens").notNull().default(0),
  model: text("model"),
  durationMs: integer("duration_ms").notNull().default(0),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
});

export const pipelines = pgTable("pipelines", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  repo: text("repo").notNull(),
  branch: text("branch").notNull().default("main"),
  environment: text("environment").notNull().default("production"),
  trigger: text("trigger").notNull().default("push"),
  description: text("description").notNull(),
  status: text("status").notNull().default("success"),
  coverage: integer("coverage").notNull().default(88),
  buildSeconds: integer("build_seconds").notNull().default(142),
  autoBuild: boolean("auto_build").notNull().default(true),
  stages: jsonb("stages").$type<{ name: string; command: string }[]>().notNull().default([]),
  lastRunAt: timestamp("last_run_at", { withTimezone: true }),
});

export const pipelineRuns = pgTable("pipeline_runs", {
  id: serial("id").primaryKey(),
  pipelineSlug: text("pipeline_slug").notNull(),
  pipelineName: text("pipeline_name").notNull(),
  commitSha: text("commit_sha").notNull(),
  commitMessage: text("commit_message").notNull(),
  branch: text("branch").notNull().default("main"),
  status: text("status").notNull().default("success"),
  triggeredBy: text("triggered_by").notNull().default("agent"),
  durationMs: integer("duration_ms").notNull().default(0),
  stages: jsonb("stages").$type<PipelineStage[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sourceFeeds = pgTable("source_feeds", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  kind: text("kind").notNull().default("docs"),
  url: text("url").notNull(),
  cadence: text("cadence").notNull().default("daily"),
  status: text("status").notNull().default("healthy"),
  items: integer("items").notNull().default(0),
  note: text("note").notNull().default(""),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
});

export const activity = pgTable("activity", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull().default("system"),
  title: text("title").notNull(),
  detail: text("detail").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const copilotMessages = pgTable("copilot_messages", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  engine: text("engine").notNull().default("local"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ListingModule = { title: string; lessons: string[] };
export type ListingInstructor = { name: string; role: string };
export type ListingReview = { name: string; quote: string; rating: number };

export const partners = pgTable("partners", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  kind: text("kind").notNull().default("company"),
  monogram: text("monogram").notNull(),
  color: text("color").notNull().default("#0b1f38"),
  fg: text("fg").notNull().default("#ffffff"),
  country: text("country").notNull().default("Global"),
  blurb: text("blurb").notNull().default(""),
  rating: integer("rating").notNull().default(47),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("◆"),
  blurb: text("blurb").notNull().default(""),
  color: text("color").notNull().default("#0b1f38"),
  sort: integer("sort").notNull().default(0),
});

export const listings = pgTable("listings", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  partnerSlug: text("partner_slug").notNull(),
  categorySlug: text("category_slug").notNull(),
  kind: text("kind").notNull().default("course"),
  level: text("level").notNull().default("Beginner"),
  durationHours: integer("duration_hours").notNull().default(12),
  weeks: integer("weeks").notNull().default(4),
  rating: integer("rating").notNull().default(47),
  reviewCount: integer("review_count").notNull().default(1200),
  learners: integer("learners").notNull().default(24000),
  priceInr: integer("price_inr").notNull().default(0),
  freeAudit: boolean("free_audit").notNull().default(true),
  badge: text("badge"),
  summary: text("summary").notNull(),
  outcomes: jsonb("outcomes").$type<string[]>().notNull().default([]),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  modules: jsonb("modules").$type<ListingModule[]>().notNull().default([]),
  instructors: jsonb("instructors").$type<ListingInstructor[]>().notNull().default([]),
  reviews: jsonb("reviews").$type<ListingReview[]>().notNull().default([]),
  guidesoftCourseSlug: text("guidesoft_course_slug"),
  sourceUrl: text("source_url"),
  sourceEngine: text("source_engine").notNull().default("curated"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const scrapeJobs = pgTable("scrape_jobs", {
  id: serial("id").primaryKey(),
  mode: text("mode").notNull().default("scrape"),
  engine: text("engine").notNull().default("local"),
  url: text("url"),
  query: text("query"),
  status: text("status").notNull().default("success"),
  title: text("title"),
  description: text("description"),
  markdown: text("markdown").notNull().default(""),
  links: jsonb("links").$type<{ url: string; title?: string | null }[]>().notNull().default([]),
  credits: integer("credits").notNull().default(1),
  markdownChars: integer("markdown_chars").notNull().default(0),
  durationMs: integer("duration_ms").notNull().default(0),
  listingSlug: text("listing_slug"),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Partner = typeof partners.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Listing = typeof listings.$inferSelect;
export type ScrapeJob = typeof scrapeJobs.$inferSelect;

export type Course = typeof courses.$inferSelect;
export type Track = typeof tracks.$inferSelect;
export type Agent = typeof agents.$inferSelect;
export type AgentTask = typeof agentTasks.$inferSelect;
export type Pipeline = typeof pipelines.$inferSelect;
export type PipelineRun = typeof pipelineRuns.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;
export type SourceFeed = typeof sourceFeeds.$inferSelect;
export type ActivityItem = typeof activity.$inferSelect;
export type CopilotMessage = typeof copilotMessages.$inferSelect;
