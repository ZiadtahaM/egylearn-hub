import { Router } from "express";
import { db, enrollmentsTable, usersTable, coursesTable } from "@workspace/db";
import { eq, and, SQL } from "drizzle-orm";
import { CreateEnrollmentBody } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

async function enrichEnrollment(e: typeof enrollmentsTable.$inferSelect) {
  const [student] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, e.studentId)).limit(1);
  const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, e.courseId)).limit(1);
  return {
    ...e,
    studentName: student?.name ?? "",
    courseName: course?.title ?? "",
    progress: parseFloat(String(e.progress ?? 0)),
    enrolledAt: e.enrolledAt.toISOString(),
  };
}

router.get("/enrollments", authMiddleware, async (req, res) => {
  const { studentId, courseId, status } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (studentId) conditions.push(eq(enrollmentsTable.studentId, parseInt(studentId)));
  if (courseId) conditions.push(eq(enrollmentsTable.courseId, parseInt(courseId)));
  if (status) conditions.push(eq(enrollmentsTable.status, status));

  const enrollments = await db.select().from(enrollmentsTable)
    .where(conditions.length ? and(...conditions) : undefined);

  const enriched = await Promise.all(enrollments.map(enrichEnrollment));
  res.json({ enrollments: enriched, total: enriched.length });
});

router.post("/enrollments", authMiddleware, async (req, res) => {
  const parsed = CreateEnrollmentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [enrollment] = await db.insert(enrollmentsTable).values({
    studentId: parsed.data.studentId,
    courseId: parsed.data.courseId,
    status: "active",
    progress: "0",
  }).returning();

  res.status(201).json(await enrichEnrollment(enrollment));
});

router.delete("/enrollments/:id", authMiddleware, async (req, res) => {
  await db.delete(enrollmentsTable).where(eq(enrollmentsTable.id, parseInt(req.params.id)));
  res.json({ message: "Unenrolled successfully" });
});

export default router;
