import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import {
  activity,
  agentTasks,
  agents,
  courses,
  enrollments,
  pipelineRuns,
  pipelines,
  sourceFeeds,
  tracks,
} from "@/db/schema";

export type CourseFilters = {
  track?: string;
  level?: string;
  mode?: string;
  q?: string;
  limit?: number;
};

export async function getTracks() {
  await ensureSeeded();
  return db.select().from(tracks).orderBy(tracks.sort);
}

export async function getCourses(filters: CourseFilters = {}) {
  await ensureSeeded();
  const clauses = [];
  if (filters.track && filters.track !== "all") clauses.push(eq(courses.trackSlug, filters.track));
  if (filters.level && filters.level !== "all") clauses.push(eq(courses.level, filters.level));
  if (filters.mode && filters.mode !== "all") clauses.push(ilike(courses.mode, `%${filters.mode}%`));
  if (filters.q) {
    const term = `%${filters.q}%`;
    clauses.push(
      or(
        ilike(courses.title, term),
        ilike(courses.summary, term),
        sql`${courses.skills}::text ilike ${term}`,
        sql`${courses.stack}::text ilike ${term}`,
      ),
    );
  }

  const query = db
    .select()
    .from(courses)
    .where(clauses.length ? and(...clauses) : undefined)
    .orderBy(desc(courses.featured), desc(courses.learners));

  return filters.limit ? query.limit(filters.limit) : query;
}

export async function getFeaturedCourses(limit = 6) {
  await ensureSeeded();
  return db
    .select()
    .from(courses)
    .where(eq(courses.featured, true))
    .orderBy(desc(courses.learners))
    .limit(limit);
}

export async function getCourseBySlug(slug: string) {
  await ensureSeeded();
  const rows = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getRelatedCourses(trackSlug: string, excludeSlug: string, limit = 3) {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(courses)
    .where(eq(courses.trackSlug, trackSlug))
    .orderBy(desc(courses.learners));
  return rows.filter((row) => row.slug !== excludeSlug).slice(0, limit);
}

export async function getAgents() {
  await ensureSeeded();
  return db.select().from(agents).orderBy(agents.id);
}

export async function getAgentTasks(limit = 8) {
  await ensureSeeded();
  return db.select().from(agentTasks).orderBy(desc(agentTasks.id)).limit(limit);
}

export async function getPipelines() {
  await ensureSeeded();
  return db.select().from(pipelines).orderBy(pipelines.id);
}

export async function getPipelineRuns(limit = 10) {
  await ensureSeeded();
  return db.select().from(pipelineRuns).orderBy(desc(pipelineRuns.id)).limit(limit);
}

export async function getSourceFeeds() {
  await ensureSeeded();
  return db.select().from(sourceFeeds).orderBy(sourceFeeds.id);
}

export async function getEnrollments(limit = 12) {
  await ensureSeeded();
  return db.select().from(enrollments).orderBy(desc(enrollments.id)).limit(limit);
}

export async function getActivity(limit = 10) {
  await ensureSeeded();
  return db.select().from(activity).orderBy(desc(activity.id)).limit(limit);
}

export async function getStats() {
  await ensureSeeded();
  const [courseCount] = await db.select({ count: sql<number>`count(*)::int` }).from(courses);
  const [learnerTotal] = await db.select({ total: sql<number>`coalesce(sum(${courses.learners}),0)::int` }).from(courses);
  const [enrollmentCount] = await db.select({ count: sql<number>`count(*)::int` }).from(enrollments);
  const [agentCount] = await db.select({ count: sql<number>`count(*)::int` }).from(agents);
  const [taskStats] = await db
    .select({
      count: sql<number>`count(*)::int`,
      tokens: sql<number>`coalesce(sum(${agentTasks.tokens}),0)::int`,
      avg: sql<number>`coalesce(avg(${agentTasks.durationMs}),0)::int`,
    })
    .from(agentTasks);
  const [runStats] = await db
    .select({
      count: sql<number>`count(*)::int`,
      green: sql<number>`coalesce(sum(case when ${pipelineRuns.status} = 'success' then 1 else 0 end),0)::int`,
      avg: sql<number>`coalesce(avg(${pipelineRuns.durationMs}),0)::int`,
    })
    .from(pipelineRuns);
  const [sourceStats] = await db
    .select({ count: sql<number>`count(*)::int`, items: sql<number>`coalesce(sum(${sourceFeeds.items}),0)::int` })
    .from(sourceFeeds);

  return {
    courses: courseCount?.count ?? 0,
    learners: learnerTotal?.total ?? 0,
    enrollments: enrollmentCount?.count ?? 0,
    agents: agentCount?.count ?? 0,
    agentRuns: taskStats?.count ?? 0,
    agentTokens: taskStats?.tokens ?? 0,
    agentAvgMs: taskStats?.avg ?? 0,
    pipelineRuns: runStats?.count ?? 0,
    pipelineSuccessRate: runStats?.count ? Math.round(((runStats.green ?? 0) / runStats.count) * 100) : 100,
    pipelineAvgMs: runStats?.avg ?? 0,
    sources: sourceStats?.count ?? 0,
    sourceItems: sourceStats?.items ?? 0,
  };
}
