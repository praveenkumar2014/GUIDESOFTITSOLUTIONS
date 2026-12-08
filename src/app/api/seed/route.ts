import { ensureSeeded } from "@/db/seed";
import { getStats } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const stats = await getStats();
    return Response.json({ ok: true, seeded: true, stats });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Seed failed" }, { status: 500 });
  }
}

export const POST = GET;
