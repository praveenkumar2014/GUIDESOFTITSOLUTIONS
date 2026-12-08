import { syncAllSources } from "@/lib/pipeline-runner";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await syncAllSources();
    return Response.json({ ok: true, ...result });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Sync failed" }, { status: 500 });
  }
}
