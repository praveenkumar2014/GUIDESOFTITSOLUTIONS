import { eq } from "drizzle-orm";
import { db } from "@/db";
import { activity, enrollments } from "@/db/schema";

export const dynamic = "force-dynamic";

const allowed = new Set(["new", "contacted", "enrolled"]);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const enrollmentId = Number(id);
    if (!Number.isFinite(enrollmentId)) {
      return Response.json({ ok: false, error: "Invalid enrollment id" }, { status: 400 });
    }
    const body = (await request.json()) as { status?: string };
    const status = (body.status ?? "").toLowerCase();
    if (!allowed.has(status)) {
      return Response.json({ ok: false, error: "Status must be new, contacted or enrolled" }, { status: 400 });
    }

    const [updated] = await db
      .update(enrollments)
      .set({ status })
      .where(eq(enrollments.id, enrollmentId))
      .returning();

    if (!updated) return Response.json({ ok: false, error: "Enrollment not found" }, { status: 404 });

    await db.insert(activity).values({
      kind: "enrollment",
      title: `Enrollment marked ${status} · ${updated.courseTitle}`,
      detail: `${updated.name} · admissions team action`,
    });

    return Response.json({ ok: true, enrollment: updated });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Failed" }, { status: 500 });
  }
}
