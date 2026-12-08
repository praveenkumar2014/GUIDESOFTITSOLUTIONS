import { triggerPipeline } from "@/lib/pipeline-runner";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const body = (await request.json().catch(() => ({}))) as {
      commitMessage?: string;
      triggeredBy?: string;
      simulateFailure?: boolean;
    };
    const run = await triggerPipeline({
      pipelineSlug: slug,
      commitMessage: body.commitMessage,
      triggeredBy: body.triggeredBy,
      simulateFailure: body.simulateFailure,
    });
    return Response.json({ ok: true, run });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "Pipeline trigger failed" },
      { status: 500 },
    );
  }
}
