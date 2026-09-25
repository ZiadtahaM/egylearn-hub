import { Router } from "express";
import { db, usersTable, coursesTable, lecturesTable, enrollmentsTable, assignmentsTable, submissionsTable, lectureProgressTable, activitiesTable } from "@workspace/db";
import { eq, count, desc, gte, and } from "drizzle-orm";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.get("/dashboard/stats", authMiddleware, async (_req, res) => {
  const [students] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "student"));
  const [teachers] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "teacher"));
  const [courses] = await db.select({ count: count() }).from(coursesTable);
  const [lectures] = await db.select({ count: count() }).from(lecturesTable);
  const [liveLectures] = await db.select({ count: count() }).from(lecturesTable).where(eq(lecturesTable.status, "live"));
  const [enrollments] = await db.select({ count: count() }).from(enrollmentsTable);

  const topCourses = await db.select().from(coursesTable).limit(5);

  res.json({
    totalStudents: Number(students?.count ?? 0),
    totalTeachers: Number(teachers?.count ?? 0),
    totalCourses: Number(courses?.count ?? 0),
    totalLectures: Number(lectures?.count ?? 0),
    activeLiveLectures: Number(liveLectures?.count ?? 0),
    totalEnrollments: Number(enrollments?.count ?? 0),
    topCourses: topCourses.map(c => ({ ...c, price: c.price ? parseFloat(String(c.price)) : 0, createdAt: c.createdAt.toISOString() })),
  });
});

router.get("/dashboard/student-summary", authMiddleware, async (req, res) => {
  const { studentId } = req.query as Record<string, string>;
  const sid = studentId ? parseInt(studentId) : 1;

  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, sid)).limit(1);
  if (!student) { res.status(404).json({ message: "Student not found" }); return; }

  const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.studentId, sid));
  const completed = enrollments.filter(e => e.status === "completed");

  const upcomingLectures = await db.select().from(lecturesTable)
    .where(eq(lecturesTable.status, "upcoming")).limit(5);

  const allAssignments = await db.select().from(assignmentsTable).limit(10);
  const submittedIds = new Set(
    (await db.select({ aId: submissionsTable.assignmentId }).from(submissionsTable).where(eq(submissionsTable.studentId, sid))).map(s => s.aId)
  );
  const pendingAssignments = allAssignments.filter(a => !submittedIds.has(a.id));

  const { passwordHash: _, ...studentData } = student;
  res.json({
    student: { ...studentData, createdAt: student.createdAt?.toISOString() },
    enrolledCourses: enrollments.length,
    completedCourses: completed.length,
    upcomingLectures: upcomingLectures.map(l => ({ ...l, scheduledAt: l.scheduledAt?.toISOString(), createdAt: l.createdAt.toISOString() })),
    pendingAssignments: pendingAssignments.map(a => ({ ...a, maxScore: parseFloat(String(a.maxScore)), dueDate: a.dueDate.toISOString(), createdAt: a.createdAt.toISOString() })),
    overallProgress: enrollments.length ? enrollments.reduce((sum, e) => sum + parseFloat(String(e.progress ?? 0)), 0) / enrollments.length : 0,
    recentActivity: [],
  });
});

router.get("/dashboard/upcoming-lectures", authMiddleware, async (req, res) => {
  const { limit = "5" } = req.query as Record<string, string>;
  const lectures = await db.select().from(lecturesTable)
    .where(eq(lecturesTable.status, "upcoming"))
    .limit(parseInt(limit));

  res.json({
    lectures: lectures.map(l => ({ ...l, scheduledAt: l.scheduledAt?.toISOString(), createdAt: l.createdAt.toISOString() })),
    total: lectures.length,
  });
});

router.get("/dashboard/teacher-stats", authMiddleware, async (req, res) => {
  const { teacherId } = req.query as Record<string, string>;
  const tid = teacherId ? parseInt(teacherId) : 1;

  const courses = await db.select().from(coursesTable).where(eq(coursesTable.teacherId, tid));
  const courseIds = courses.map(c => c.id);

  let totalStudents = 0;
  for (const cid of courseIds) {
    const [enrCount] = await db.select({ count: count() }).from(enrollmentsTable).where(eq(enrollmentsTable.courseId, cid));
    totalStudents += Number(enrCount?.count ?? 0);
  }

  const [lectureCount] = courseIds.length
    ? await Promise.all(courseIds.map(cid => db.select({ count: count() }).from(lecturesTable).where(eq(lecturesTable.courseId, cid)))).then(results => [{ count: results.reduce((sum, r) => sum + Number(r[0]?.count ?? 0), 0) }])
    : [{ count: 0 }];

  res.json({
    totalStudents,
    totalCourses: courses.length,
    totalLectures: Number(lectureCount?.count ?? 0),
    pendingGrading: 0,
    averageRating: 4.7,
    courseBreakdown: courses.map(c => ({ ...c, price: c.price ? parseFloat(String(c.price)) : 0, createdAt: c.createdAt.toISOString() })),
  });
});

router.get("/dashboard/recent-activity", authMiddleware, async (req, res) => {
  const { limit = "10" } = req.query as Record<string, string>;
  const activities = await db.select().from(activitiesTable)
    .orderBy(desc(activitiesTable.createdAt))
    .limit(parseInt(limit));

  res.json({ activities: activities.map(a => ({ ...a, createdAt: a.createdAt.toISOString() })) });
});

export default router;
