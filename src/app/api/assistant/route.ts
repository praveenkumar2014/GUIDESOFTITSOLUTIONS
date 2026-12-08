import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { activity, copilotMessages } from "@/db/schema";
import { askCopilot, getEngineInfo, type ChatTurn } from "@/lib/assistant";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

function cleanSession(value: unknown) {
  return typeof value === "string" && /^[a-zA-Z0-9-]{6,64}$/.test(value) ? value : null;
}

export async function GET(request: Request) {
  const sessionId = cleanSession(new URL(request.url).searchParams.get("sessionId"));
  if (!sessionId) return Response.json({ ok: true, messages: [], engine: getEngineInfo() });
  await ensureSeeded();
  const messages = await db
    .select()
    .from(copilotMessages)
    .where(eq(copilotMessages.sessionId, sessionId))
    .orderBy(asc(copilotMessages.id));
  return Response.json({
    ok: true,
    engine: getEngineInfo(),
    messages: messages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
      createdAt: message.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const body = (await request.json()) as { sessionId?: unknown; message?: unknown; history?: unknown };
    const sessionId = cleanSession(body.sessionId);
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
    if (!sessionId) return Response.json({ ok: false, error: "Invalid session" }, { status: 400 });
    if (message.length < 2) return Response.json({ ok: false, error: "Ask a question to get started." }, { status: 400 });

    const history: ChatTurn[] = Array.isArray(body.history)
      ? (body.history as ChatTurn[])
          .filter(
            (turn) =>
              turn &&
              (turn.role === "user" || turn.role === "assistant") &&
              typeof turn.content === "string" &&
              turn.content.length > 0,
          )
          .slice(-6)
          .map((turn) => ({ role: turn.role, content: turn.content.slice(0, 1500) }))
      : [];

    const result = await askCopilot([...history, { role: "user", content: message }]);

    await db.insert(copilotMessages).values([
      { sessionId, role: "user", content: message, engine: result.engine },
      { sessionId, role: "assistant", content: result.content, engine: result.engine },
    ]);

    await db.insert(activity).values({
      kind: "copilot",
      title: "Learner question answered by Copilot",
      detail: `${result.engine === "openai" ? result.model : "local catalog engine"} · ${message.slice(0, 70)}`,
    });

    return Response.json({
      ok: true,
      reply: result.content,
      engine: result.engine,
      model: result.model,
    });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "Copilot unavailable" },
      { status: 500 },
    );
  }
}
