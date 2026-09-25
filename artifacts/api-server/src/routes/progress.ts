import { Router } from "express";
import { db, lectureProgressTable, lecturesTable, activitiesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
const MarkWatchedBody = z.object({ lectureId: z.number(), watchDuration: z.number().optional() });
import { authMiddleware, type AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

router.get("/progress", authMiddleware, async (req: AuthRequest, res) => {
  const { studentId, courseId } = req.query as Record<string, string>;
  const sid = studentId ? parseInt(studentId) : req.userId!;

  let progressRows = await db.select().from(lectureProgressTable).where(eq(lectureProgressTable.studentId, sid));

  if (courseId) {
    const courseLectures = await db.select({ id: lecturesTable.id }).from(lecturesTable).where(eq(lecturesTable.courseId, parseInt(courseId)));
    const lectureIds = new Set(courseLectures.map(l => l.id));
    progressRows = progressRows.filter(p => lectureIds.has(p.lectureId));
  }

  const enriched = await Promise.all(progressRows.map(async (p) => {
    const [lecture] = await db.select({ title: lecturesTable.title, courseId: lecturesTable.courseId }).from(lecturesTable).where(eq(lecturesTable.id, p.lectureId)).limit(1);
    return {
      ...p,
      lectureTitle: lecture?.title ?? "",
      courseId: lecture?.courseId ?? null,
      watchedAt: p.watchedAt?.toISOString() ?? null,
    };
  }));

  res.json({ progress: enriched });
});

router.post("/progress/lecture", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = MarkWatchedBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const existing = await db.select().from(lectureProgressTable)
    .where(and(eq(lectureProgressTable.studentId, req.userId!), eq(lectureProgressTable.lectureId, parsed.data.lectureId)))
    .limit(1);

  if (existing[0]) {
    await db.update(lectureProgressTable)
      .set({ watched: true, watchDuration: parsed.data.watchDuration ?? null, watchedAt: new Date() })
      .where(eq(lectureProgressTable.id, existing[0].id));
  } else {
    await db.insert(lectureProgressTable).values({
      studentId: req.userId!,
      lectureId: parsed.data.lectureId,
      watched: true,
      watchDuration: parsed.data.watchDuration ?? null,
      watchedAt: new Date(),
    });
  }

  res.json({ message: "Lecture marked as watched" });
});

export default router;
