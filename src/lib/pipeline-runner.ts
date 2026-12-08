import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { activity, pipelineRuns, pipelines, sourceFeeds } from "@/db/schema";
import type { PipelineStage } from "@/db/schema";

function sha() {
  return Math.random().toString(16).slice(2, 9);
}

const rnd = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export async function triggerPipeline(input: {
  pipelineSlug: string;
  commitMessage?: string;
  triggeredBy?: string;
  simulateFailure?: boolean;
}) {
  const rows = await db.select().from(pipelines).where(eq(pipelines.slug, input.pipelineSlug)).limit(1);
  const pipeline = rows[0];
  if (!pipeline) throw new Error("Pipeline not found");

  const definitions = pipeline.stages.length
    ? pipeline.stages
    : [
        { name: "install", command: "npm ci" },
        { name: "build", command: "npm run build" },
        { name: "deploy", command: "vercel deploy --prod" },
      ];

  const failIndex = input.simulateFailure ? definitions.length - 1 : -1;
  let elapsed = 0;

  const stages: PipelineStage[] = definitions.map((definition, index) => {
    const ms = rnd(900, 3400);
    elapsed += ms;
    const failed = index === failIndex;
    const skipped = failIndex >= 0 && index > failIndex;
    return {
      name: definition.name,
      status: failed ? "failed" : skipped ? "skipped" : "success",
      ms,
      log: failed
        ? `$ ${definition.command}\n→ step failed: exit code 1\nError: smoke test timed out waiting for /dashboard KPI cards (30s)\nbrowser: chromium 131 · trace saved to artifacts/trace.zip\nrun: gh run view ${sha()} --log-failed`
        : skipped
          ? `$ ${definition.command}\n↷ skipped because a previous stage failed`
          : `$ ${definition.command}\n→ ${definition.name === "test" || definition.name === "e2e" || definition.name === "tests" ? "42 passed · 0 failed · coverage ok" : definition.name === "deploy" ? "production alias updated · healthcheck 200 OK" : "completed successfully"} in ${(ms / 1000).toFixed(1)}s`,
    };
  });

  const status = failIndex >= 0 ? "failed" : "success";
  const commitSha = sha();
  const commitMessage =
    input.commitMessage?.trim() ||
    (input.triggeredBy === "auto-build"
      ? `chore(catalog): auto-build from all synced sources`
      : `feat(platform): refresh catalog from live sources`);

  const [run] = await db
    .insert(pipelineRuns)
    .values({
      pipelineSlug: pipeline.slug,
      pipelineName: pipeline.name,
      commitSha,
      commitMessage,
      branch: pipeline.branch,
      status,
      triggeredBy: input.triggeredBy?.trim() || "manual · dashboard",
      durationMs: elapsed,
      stages,
    })
    .returning();

  await db
    .update(pipelines)
    .set({
      status,
      lastRunAt: new Date(),
      buildSeconds: Math.round(elapsed / 1000),
      coverage: Math.max(70, Math.min(99, pipeline.coverage + (status === "success" ? rnd(0, 2) - 1 : -3))),
    })
    .where(eq(pipelines.slug, pipeline.slug));

  await db.insert(activity).values({
    kind: "pipeline",
    title: `${pipeline.name} · ${status === "success" ? "build green" : "build failed"}`,
    detail: `${commitSha} · ${stages.length} stages · ${(elapsed / 1000).toFixed(1)}s · ${run.triggeredBy}`,
  });

  return { ...run, createdAt: run.createdAt.toISOString() };
}

export async function syncAllSources() {
  const feeds = await db.select().from(sourceFeeds);
  const now = new Date();
  await db
    .update(sourceFeeds)
    .set({
      lastSyncedAt: now,
      status: "healthy",
      items: sql`${sourceFeeds.items} + floor(random() * 6 + 1)::int`,
    })
    .where(sql`true`);

  const refreshed = await db.select().from(sourceFeeds);
  const total = refreshed.reduce((sum, feed) => sum + feed.items, 0);
  await db.insert(activity).values({
    kind: "source",
    title: "Auto-build triggered from all sources",
    detail: `${feeds.length} sources synced · ${total.toLocaleString()} items indexed · catalog rebuild queued`,
  });

  return {
    synced: feeds.length,
    items: total,
    at: now.toISOString(),
    sources: refreshed.map((feed) => ({
      slug: feed.slug,
      name: feed.name,
      items: feed.items,
      status: feed.status,
      lastSyncedAt: feed.lastSyncedAt?.toISOString() ?? null,
    })),
  };
}
