import { getCourses, getTracks } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  try {
    const [courses, tracks] = await Promise.all([
      getCourses({
        track: searchParams.get("track") ?? undefined,
        level: searchParams.get("level") ?? undefined,
        mode: searchParams.get("mode") ?? undefined,
        q: searchParams.get("q") ?? undefined,
      }),
      getTracks(),
    ]);
    return Response.json({ ok: true, courses, tracks });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Failed" }, { status: 500 });
  }
}
