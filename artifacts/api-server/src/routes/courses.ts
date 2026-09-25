import { Router } from "express";
import { db, coursesTable, usersTable, enrollmentsTable, lecturesTable } from "@workspace/db";
import { eq, ilike, and, count, SQL } from "drizzle-orm";
import { CreateCourseBody, UpdateCourseBody } from "@workspace/api-zod";
import { authMiddleware, type AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

async function enrichCourse(course: typeof coursesTable.$inferSelect) {
  const [teacher] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, course.teacherId)).limit(1);
  const [enrCount] = await db.select({ count: count() }).from(enrollmentsTable).where(eq(enrollmentsTable.courseId, course.id));
  const [lecCount] = await db.select({ count: count() }).from(lecturesTable).where(eq(lecturesTable.courseId, course.id));
  return {
    ...course,
    teacherName: teacher?.name ?? "",
    enrollmentCount: Number(enrCount?.count ?? 0),
    lectureCount: Number(lecCount?.count ?? 0),
    price: course.price ? parseFloat(String(course.price)) : 0,
    createdAt: course.createdAt.toISOString(),
  };
}

router.get("/courses", async (req, res) => {
  const { subject, gradeLevel, teacherId, search, page = "1", limit = "20" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (subject) conditions.push(eq(coursesTable.subject, subject));
  if (gradeLevel) conditions.push(eq(coursesTable.gradeLevel, gradeLevel));
  if (teacherId) conditions.push(eq(coursesTable.teacherId, parseInt(teacherId)));
  if (search) conditions.push(ilike(coursesTable.title, `%${search}%`));

  const courses = await db.select().from(coursesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .limit(parseInt(limit))
    .offset((parseInt(page) - 1) * parseInt(limit));

  const enriched = await Promise.all(courses.map(enrichCourse));
  res.json({ courses: enriched, total: enriched.length, page: parseInt(page), limit: parseInt(limit) });
});

router.post("/courses", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = CreateCourseBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [course] = await db.insert(coursesTable).values({
    ...parsed.data,
    teacherId: req.userId!,
    price: parsed.data.price != null ? String(parsed.data.price) : undefined,
  }).returning();

  res.status(201).json(await enrichCourse(course));
});

router.get("/courses/:id", async (req, res) => {
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, parseInt(req.params.id))).limit(1);
  if (!course) { res.status(404).json({ message: "Course not found" }); return; }

  const lectures = await db.select().from(lecturesTable).where(eq(lecturesTable.courseId, course.id));
  const [teacher] = await db.select().from(usersTable).where(eq(usersTable.id, course.teacherId)).limit(1);
  const enriched = await enrichCourse(course);

  res.json({
    ...enriched,
    lectures: lectures.map(l => ({ ...l, scheduledAt: l.scheduledAt?.toISOString(), createdAt: l.createdAt.toISOString() })),
    teacher: teacher ? { ...teacher, passwordHash: undefined, createdAt: teacher.createdAt?.toISOString() } : null,
  });
});

router.patch("/courses/:id", authMiddleware, async (req, res) => {
  const parsed = UpdateCourseBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [updated] = await db.update(coursesTable)
    .set({ ...parsed.data, price: parsed.data.price != null ? String(parsed.data.price) : undefined, updatedAt: new Date() })
    .where(eq(coursesTable.id, parseInt(req.params.id)))
    .returning();

  if (!updated) { res.status(404).json({ message: "Course not found" }); return; }
  res.json(await enrichCourse(updated));
});

router.delete("/courses/:id", authMiddleware, async (req, res) => {
  await db.delete(coursesTable).where(eq(coursesTable.id, parseInt(req.params.id)));
  res.json({ message: "Course deleted" });
});

export default router;
