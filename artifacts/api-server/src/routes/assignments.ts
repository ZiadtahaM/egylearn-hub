import { Router } from "express";
import { db, assignmentsTable, submissionsTable, coursesTable, usersTable } from "@workspace/db";
import { eq, and, count, SQL } from "drizzle-orm";
import { CreateAssignmentBody, SubmitAssignmentBody, GradeSubmissionBody } from "@workspace/api-zod";
import { authMiddleware, type AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

async function enrichAssignment(a: typeof assignmentsTable.$inferSelect) {
  const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, a.courseId)).limit(1);
  const [subCount] = await db.select({ count: count() }).from(submissionsTable).where(eq(submissionsTable.assignmentId, a.id));
  const [gradedCount] = await db.select({ count: count() }).from(submissionsTable)
    .where(and(eq(submissionsTable.assignmentId, a.id), eq(submissionsTable.status, "graded")));
  return {
    ...a,
    courseName: course?.title ?? "",
    maxScore: parseFloat(String(a.maxScore ?? 100)),
    submissionCount: Number(subCount?.count ?? 0),
    gradedCount: Number(gradedCount?.count ?? 0),
    dueDate: a.dueDate.toISOString(),
    createdAt: a.createdAt.toISOString(),
  };
}

router.get("/assignments", authMiddleware, async (req, res) => {
  const { courseId, status } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (courseId) conditions.push(eq(assignmentsTable.courseId, parseInt(courseId)));

  const assignments = await db.select().from(assignmentsTable)
    .where(conditions.length ? and(...conditions) : undefined);

  const enriched = await Promise.all(assignments.map(enrichAssignment));
  res.json({ assignments: enriched, total: enriched.length });
});

router.post("/assignments", authMiddleware, async (req, res) => {
  const parsed = CreateAssignmentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [assignment] = await db.insert(assignmentsTable).values({
    ...parsed.data,
    dueDate: new Date(parsed.data.dueDate),
    maxScore: parsed.data.maxScore != null ? String(parsed.data.maxScore) : undefined,
  }).returning();

  res.status(201).json(await enrichAssignment(assignment));
});

router.get("/assignments/:id", authMiddleware, async (req, res) => {
  const [assignment] = await db.select().from(assignmentsTable).where(eq(assignmentsTable.id, parseInt(req.params.id))).limit(1);
  if (!assignment) { res.status(404).json({ message: "Assignment not found" }); return; }
  res.json(await enrichAssignment(assignment));
});

router.post("/assignments/:id/submit", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = SubmitAssignmentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [submission] = await db.insert(submissionsTable).values({
    assignmentId: parseInt(req.params.id),
    studentId: req.userId!,
    content: parsed.data.content,
    fileUrl: parsed.data.fileUrl ?? null,
    status: "submitted",
  }).returning();

  const [student] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  res.json({
    ...submission,
    studentName: student?.name ?? "",
    score: submission.score ? parseFloat(String(submission.score)) : null,
    submittedAt: submission.submittedAt.toISOString(),
    gradedAt: submission.gradedAt?.toISOString() ?? null,
  });
});

router.post("/assignments/:id/grade", authMiddleware, async (req, res) => {
  const parsed = GradeSubmissionBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [updated] = await db.update(submissionsTable)
    .set({ score: String(parsed.data.score), feedback: parsed.data.feedback ?? null, status: "graded", gradedAt: new Date() })
    .where(eq(submissionsTable.id, parsed.data.submissionId))
    .returning();

  if (!updated) { res.status(404).json({ message: "Submission not found" }); return; }
  const [student] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.studentId)).limit(1);
  res.json({
    ...updated,
    studentName: student?.name ?? "",
    score: updated.score ? parseFloat(String(updated.score)) : null,
    submittedAt: updated.submittedAt.toISOString(),
    gradedAt: updated.gradedAt?.toISOString() ?? null,
  });
});

export default router;
