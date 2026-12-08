import { db } from "@/db";
import { activity, courses, enrollments } from "@/db/schema";
import { getEnrollments } from "@/lib/data";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await getEnrollments(40);
    return Response.json({ ok: true, enrollments: rows });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const text = (key: string) => (typeof body[key] === "string" ? (body[key] as string).trim() : "");
    const name = text("name");
    const email = text("email");
    const phone = text("phone");
    const courseSlug = text("courseSlug");

    if (name.length < 2) return Response.json({ ok: false, error: "Please share your full name." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ ok: false, error: "That email address does not look valid." }, { status: 400 });
    }
    if (phone.replace(/\D/g, "").length < 10) {
      return Response.json({ ok: false, error: "Enter a 10-digit mobile number." }, { status: 400 });
    }

    const courseRows = await db.select().from(courses).where(eq(courses.slug, courseSlug)).limit(1);
    const course = courseRows[0];
    if (!course) return Response.json({ ok: false, error: "Choose a program from the catalog." }, { status: 400 });

    const [created] = await db
      .insert(enrollments)
      .values({
        name,
        email,
        phone,
        courseSlug: course.slug,
        courseTitle: course.title,
        mode: text("mode") || "Online",
        batch: text("batch") || "Weekday",
        experience: text("experience") || "Fresher",
        goal: text("goal") || "Placement",
        notes: text("notes") || null,
        status: "new",
        source: text("source") || "website",
      })
      .returning();

    await db.insert(activity).values({
      kind: "enrollment",
      title: `New enrollment · ${course.title}`,
      detail: `${name} · ${text("mode") || "Online"} · ${text("batch") || "Weekday"} batch · goal: ${text("goal") || "Placement"}`,
    });

    return Response.json({ ok: true, enrollment: created }, { status: 201 });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "Could not save your request." },
      { status: 500 },
    );
  }
}
