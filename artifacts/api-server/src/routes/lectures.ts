import { Router } from "express";
import { db, lecturesTable, coursesTable, usersTable } from "@workspace/db";
import { eq, and, SQL } from "drizzle-orm";
import { CreateLectureBody, UpdateLectureBody } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

async function enrichLecture(l: typeof lecturesTable.$inferSelect) {
  const [course] = await db.select({ title: coursesTable.title, teacherId: coursesTable.teacherId }).from(coursesTable).where(eq(coursesTable.id, l.courseId)).limit(1);
  let teacherName = "";
  if (course?.teacherId) {
    const [teacher] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, course.teacherId)).limit(1);
    teacherName = teacher?.name ?? "";
  }
  return {
    ...l,
    courseName: course?.title ?? "",
    teacherName,
    scheduledAt: l.scheduledAt?.toISOString() ?? null,
    createdAt: l.createdAt.toISOString(),
  };
}

router.get("/lectures", async (req, res) => {
  const { courseId, status, page = "1", limit = "20" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (courseId) conditions.push(eq(lecturesTable.courseId, parseInt(courseId)));
  if (status) conditions.push(eq(lecturesTable.status, status));

  const lectures = await db.select().from(lecturesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .limit(parseInt(limit))
    .offset((parseInt(page) - 1) * parseInt(limit));

  const enriched = await Promise.all(lectures.map(enrichLecture));
  res.json({ lectures: enriched, total: enriched.length });
});

router.post("/lectures", authMiddleware, async (req, res) => {
  const parsed = CreateLectureBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [lecture] = await db.insert(lecturesTable).values({
    ...parsed.data,
    scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : undefined,
  }).returning();

  res.status(201).json(await enrichLecture(lecture));
});

router.get("/lectures/:id", async (req, res) => {
  const [lecture] = await db.select().from(lecturesTable).where(eq(lecturesTable.id, parseInt(req.params.id))).limit(1);
  if (!lecture) { res.status(404).json({ message: "Lecture not found" }); return; }
  res.json(await enrichLecture(lecture));
});

router.patch("/lectures/:id", authMiddleware, async (req, res) => {
  const parsed = UpdateLectureBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [updated] = await db.update(lecturesTable)
    .set({ ...parsed.data, scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : undefined, updatedAt: new Date() })
    .where(eq(lecturesTable.id, parseInt(req.params.id)))
    .returning();

  if (!updated) { res.status(404).json({ message: "Lecture not found" }); return; }
  res.json(await enrichLecture(updated));
});

router.post("/lectures/:id/join", authMiddleware, async (req, res) => {
  const [lecture] = await db.select().from(lecturesTable).where(eq(lecturesTable.id, parseInt(req.params.id))).limit(1);
  if (!lecture) { res.status(404).json({ message: "Lecture not found" }); return; }

  // Update viewer count
  await db.update(lecturesTable).set({ viewerCount: (lecture.viewerCount ?? 0) + 1 }).where(eq(lecturesTable.id, lecture.id));

  res.json({
    lectureId: lecture.id,
    roomToken: Buffer.from(`lecture_${lecture.id}_${Date.now()}`).toString("base64"),
    roomUrl: `https://meet.edumisr.com/lecture-${lecture.id}`,
  });
});

export default router;
