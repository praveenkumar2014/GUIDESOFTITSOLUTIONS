import { runAgentTask } from "@/lib/agent-runner";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const body = (await request.json().catch(() => ({}))) as { objective?: string; target?: string };
    const result = await runAgentTask({ agentSlug: slug, objective: body.objective, target: body.target });
    return Response.json({ ok: true, task: result });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "Agent run failed" },
      { status: 500 },
    );
  }
}
