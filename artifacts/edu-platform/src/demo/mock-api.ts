// Sample-data mode: answers /api/* requests in the browser so the public demo runs
// with no server and no database. Everything here is made-up sample data for a
// fictional learning platform; no real teacher, student or course is shown.
type Json = Record<string, any>;
const now = () => new Date().toISOString();
const at = (days: number, hour = 17) => {
  const d = new Date(Date.now() + days * 86400000);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};
let seq = 900;
const nid = () => ++seq;

const PALETTE: [string, string][] = [
  ["#0f766e", "#99f6e4"], ["#1d4ed8", "#bfdbfe"], ["#7c3aed", "#ddd6fe"],
  ["#b45309", "#fde68a"], ["#be123c", "#fecdd3"], ["#065f46", "#a7f3d0"],
];

// Simple inline artwork so cards are not empty and no external host is needed.
function art(i: number) {
  const [ink, tint] = PALETTE[i % PALETTE.length] as [string, string];
  const shapes = [
    `<rect x="40" y="60" width="120" height="80" rx="10" fill="${ink}" opacity="0.85"/><rect x="60" y="40" width="80" height="24" rx="8" fill="${ink}"/>`,
    `<circle cx="100" cy="90" r="42" fill="${ink}" opacity="0.85"/><rect x="92" y="40" width="16" height="100" fill="${ink}"/>`,
    `<path d="M40 130 L100 50 L160 130 Z" fill="${ink}" opacity="0.85"/>`,
    `<rect x="50" y="50" width="100" height="100" rx="16" fill="${ink}" opacity="0.8"/><circle cx="100" cy="100" r="26" fill="${tint}"/>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180"><rect width="200" height="180" fill="${tint}"/>${shapes[i % shapes.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const user = {
  id: 1, name: "Demo Student", nameAr: "طالب تجريبي", email: "demo@example.com", role: "student",
  phone: "", gradeLevel: "Secondary (10-12)", subject: "", avatarUrl: "", bio: "", isActive: true, createdAt: at(-180),
};

const teachers: Json[] = [
  { id: 11, name: "Mona Adel", nameAr: "منى عادل", email: "mona@example.com", role: "teacher", subject: "Mathematics", avatarUrl: "", bio: "", isActive: true, createdAt: at(-300) },
  { id: 12, name: "Hassan Fahmy", nameAr: "حسن فهمي", email: "hassan@example.com", role: "teacher", subject: "Physics", avatarUrl: "", bio: "", isActive: true, createdAt: at(-280) },
  { id: 13, name: "Rania Samir", nameAr: "رانيا سمير", email: "rania@example.com", role: "teacher", subject: "Chemistry", avatarUrl: "", bio: "", isActive: true, createdAt: at(-260) },
  { id: 14, name: "Karim Nabil", nameAr: "كريم نبيل", email: "karim@example.com", role: "teacher", subject: "Biology", avatarUrl: "", bio: "", isActive: true, createdAt: at(-240) },
  { id: 15, name: "Sara Lutfi", nameAr: "سارة لطفي", email: "sara@example.com", role: "teacher", subject: "English", avatarUrl: "", bio: "", isActive: true, createdAt: at(-220) },
];

const courseDefs: [string, string, string, string, number][] = [
  ["Algebra Foundations", "أساسيات الجبر", "Mathematics", "Secondary (10-12)", 250],
  ["Calculus in Practice", "التفاضل والتكامل عملياً", "Mathematics", "Secondary (10-12)", 300],
  ["Mechanics and Motion", "الميكانيكا والحركة", "Physics", "Secondary (10-12)", 280],
  ["Electricity Basics", "أساسيات الكهرباء", "Physics", "Preparatory (7-9)", 220],
  ["Organic Chemistry Intro", "مقدمة الكيمياء العضوية", "Chemistry", "Secondary (10-12)", 320],
  ["Cell Biology", "بيولوجيا الخلية", "Biology", "Preparatory (7-9)", 200],
  ["English Grammar Lab", "مختبر قواعد الإنجليزية", "English", "Primary (1-6)", 150],
  ["Arabic Writing Skills", "مهارات الكتابة العربية", "Arabic", "Preparatory (7-9)", 180],
];
const courses: Json[] = courseDefs.map((c, i) => ({
  id: i + 1, title: c[0], titleAr: c[1],
  description: `A structured ${c[2].toLowerCase()} course with recorded lectures, assignments and progress tracking.`,
  descriptionAr: `مقرر ${c[2]} منظم مع محاضرات مسجلة وواجبات ومتابعة للتقدم.`,
  teacherId: teachers[i % teachers.length]!.id, teacherName: teachers[i % teachers.length]!.name,
  subject: c[2], gradeLevel: c[3], thumbnailUrl: art(i), price: c[4], isPublished: true,
  enrollmentCount: 120 + i * 47, lectureCount: 6 + (i % 4), createdAt: at(-150 + i * 8),
}));

const lectureDefs: [number, string, string, string, number][] = [
  [1, "Linear equations", "المعادلات الخطية", "recorded", 42],
  [1, "Inequalities", "المتباينات", "live", 0],
  [2, "Limits and continuity", "النهايات والاتصال", "recorded", 51],
  [3, "Newton's laws", "قوانين نيوتن", "recorded", 47],
  [3, "Work and energy", "الشغل والطاقة", "upcoming", 0],
  [4, "Circuits in series", "التوالي والتوازي", "recorded", 38],
  [5, "Hydrocarbons", "الهيدروكربونات", "upcoming", 0],
  [6, "Cell structure", "تركيب الخلية", "recorded", 44],
  [7, "Tenses review", "مراجعة الأزمنة", "recorded", 35],
  [8, "Paragraph building", "بناء الفقرة", "recorded", 40],
];
const lectures: Json[] = lectureDefs.map((l, i) => {
  const c = courses[l[0] - 1] as Json;
  return {
    id: i + 1, courseId: c.id, courseName: c.title, teacherName: c.teacherName,
    title: l[1], titleAr: l[2], description: "Recorded lecture with exercises at the end.",
    status: l[3], scheduledAt: l[3] === "recorded" ? at(-20 + i) : at(2 + i, 18),
    duration: l[4], recordingUrl: "", thumbnailUrl: art(i + 2), viewerCount: 80 + i * 21, createdAt: at(-60 + i * 3),
  };
});

const assignmentDefs: [number, string, string, number, number][] = [
  [1, "Solve 20 equations", "حل 20 معادلة", 3, 20],
  [2, "Limits worksheet", "ورقة النهايات", 5, 25],
  [3, "Newton's laws problems", "مسائل قوانين نيوتن", 2, 20],
  [5, "Hydrocarbon naming", "تسمية الهيدروكربونات", 7, 15],
  [7, "Tenses quiz", "اختبار الأزمنة", 1, 10],
];
const assignments: Json[] = assignmentDefs.map((a, i) => {
  const c = courses[a[0] - 1] as Json;
  return {
    id: i + 1, courseId: c.id, courseName: c.title, title: a[1], titleAr: a[2],
    description: "Complete the worksheet and submit before the deadline.", dueDate: at(a[3]), maxScore: a[4],
    submissionCount: 40 + i * 12, gradedCount: 30 + i * 9, createdAt: at(-12 + i * 2),
  };
});

const channels: Json[] = [
  { id: 1, name: "Algebra Foundations", nameAr: "أساسيات الجبر", type: "course", courseId: 1, memberCount: 184, lastMessage: "Worksheet is up for this week.", lastMessageAt: at(-0.2), createdAt: at(-100) },
  { id: 2, name: "Physics - Grade 12", nameAr: "فيزياء - ثالثة ثانوي", type: "course", courseId: 3, memberCount: 152, lastMessage: "Live session starts at 6 pm.", lastMessageAt: at(-0.6), createdAt: at(-90) },
  { id: 3, name: "Platform announcements", nameAr: "إعلانات المنصة", type: "announcement", memberCount: 940, lastMessage: "New lectures added this week.", lastMessageAt: at(-1.2), createdAt: at(-200) },
  { id: 4, name: "Mona Adel", nameAr: "منى عادل", type: "direct", memberCount: 2, lastMessage: "Happy to review your solution.", lastMessageAt: at(-2), createdAt: at(-60) },
];

const enrollments: Json[] = [
  [1, "active", 62], [2, "active", 35], [3, "active", 48], [5, "completed", 100], [7, "active", 20],
].map((e, i) => {
  const c = courses[(e[0] as number) - 1] as Json;
  return {
    id: i + 1, studentId: 1, studentName: user.name, courseId: c.id, courseName: c.title,
    status: e[1], progress: e[2], enrolledAt: at(-40 + i * 5),
  };
});

const dashboardStats = () => ({
  totalStudents: 1240, totalTeachers: teachers.length * 9, totalCourses: courses.length * 6,
  totalLectures: lectures.length * 14, activeLiveLectures: 3, totalEnrollments: 3860,
  topCourses: courses.slice(0, 4),
});

const studentSummary = () => ({
  student: user, enrolledCourses: enrollments.length, completedCourses: enrollments.filter((e) => e.status === "completed").length,
  upcomingLectures: lectures.filter((l) => l.status !== "recorded").slice(0, 3),
  pendingAssignments: assignments.slice(0, 3), overallProgress: 46,
});

const recentActivity = () => ([
  { id: 1, type: "lecture", text: "Watched Linear equations", createdAt: at(-0.3) },
  { id: 2, type: "assignment", text: "Submitted Newton's laws problems", createdAt: at(-1) },
  { id: 3, type: "enrollment", text: "Enrolled in Organic Chemistry Intro", createdAt: at(-4) },
  { id: 4, type: "grade", text: "Scored 18/20 on Limits worksheet", createdAt: at(-6) },
]);

const list = <T,>(arr: T[], q: URLSearchParams) => {
  const limit = Number(q.get("limit") ?? 20), page = Number(q.get("page") ?? 1);
  return arr.slice((page - 1) * limit, (page - 1) * limit + limit);
};

function route(method: string, path: string, q: URLSearchParams, body: Json): [number, any] {
  const seg = path.replace(/^\/api/, "").split("/").filter(Boolean);
  const id = Number(seg[1]);
  const tail = seg[2] ?? "";

  if (method !== "GET") {
    if (seg[0] === "auth") {
      if (seg[1] === "logout") return [200, { ok: true }];
      return [200, { token: "demo-token", user }];
    }
    if (seg[0] === "enrollments") {
      const c = courses.find((x) => x.id === Number(body.courseId)) ?? (courses[0] as Json);
      const e = { id: nid(), studentId: 1, studentName: user.name, courseId: c.id, courseName: c.title, status: "active", progress: 0, enrolledAt: now() };
      enrollments.unshift(e); return [201, e];
    }
    if (seg[0] === "assignments" && tail === "submit") return [200, { ok: true }];
    if (seg[0] === "assignments" && tail === "grade") return [200, { ok: true }];
    if (seg[0] === "courses") {
      const c = { id: nid(), title: body.title ?? "New course", titleAr: body.titleAr ?? "", description: body.description ?? "", descriptionAr: body.descriptionAr ?? "", teacherId: 11, teacherName: teachers[0]!.name, subject: body.subject ?? "Mathematics", gradeLevel: body.gradeLevel ?? "Secondary (10-12)", thumbnailUrl: art(3), price: body.price ?? 0, isPublished: !!body.isPublished, enrollmentCount: 0, lectureCount: 0, createdAt: now() };
      courses.unshift(c); return [201, c];
    }
    if (seg[0] === "lectures") {
      const c = courses.find((x) => x.id === Number(body.courseId)) ?? (courses[0] as Json);
      const l = { id: nid(), courseId: c.id, courseName: c.title, teacherName: c.teacherName, title: body.title ?? "New lecture", titleAr: body.titleAr ?? "", description: body.description ?? "", status: "upcoming", scheduledAt: body.scheduledAt ?? now(), duration: body.duration ?? 45, recordingUrl: "", thumbnailUrl: art(1), viewerCount: 0, createdAt: now() };
      lectures.unshift(l); return [201, l];
    }
    if (seg[0] === "assignments") {
      const c = courses.find((x) => x.id === Number(body.courseId)) ?? (courses[0] as Json);
      const a = { id: nid(), courseId: c.id, courseName: c.title, title: body.title ?? "New assignment", titleAr: body.titleAr ?? "", description: body.description ?? "", dueDate: body.dueDate ?? at(7), maxScore: body.maxScore ?? 20, submissionCount: 0, gradedCount: 0, createdAt: now() };
      assignments.unshift(a); return [201, a];
    }
    if (seg[0] === "channels") {
      const c = { id: nid(), name: body.name ?? "New channel", nameAr: body.nameAr ?? "", type: body.type ?? "course", courseId: body.courseId, memberCount: 1, lastMessage: "", lastMessageAt: now(), createdAt: now() };
      channels.unshift(c); return [201, c];
    }
    return [200, { ok: true }];
  }

  switch (seg[0]) {
    case "healthz": return [200, { status: "ok" }];
    case "auth": return [200, user];
    case "users": return [200, [user, ...teachers]];
    case "courses": {
      if (id) {
        const c = courses.find((x) => x.id === id);
        if (!c) return [404, { message: "not found" }];
        return [200, { ...c, lectures: lectures.filter((l) => l.courseId === id), teacher: teachers.find((t) => t.id === c.teacherId) ?? teachers[0] }];
      }
      const subject = q.get("subject"), grade = q.get("gradeLevel"), search = (q.get("search") ?? "").toLowerCase();
      let items = courses.slice();
      if (subject && subject !== "All") items = items.filter((c) => c.subject === subject);
      if (grade) items = items.filter((c) => c.gradeLevel === grade);
      if (search) items = items.filter((c) => `${c.title} ${c.titleAr ?? ""} ${c.subject}`.toLowerCase().includes(search));
      const paged = list(items, q);
      return [200, { courses: paged, total: items.length, page: Number(q.get("page") ?? 1), limit: Number(q.get("limit") ?? 20) }];
    }
    case "lectures": {
      if (id) { const l = lectures.find((x) => x.id === id); return l ? [200, l] : [404, { message: "not found" }]; }
      let items = lectures.slice();
      if (q.get("courseId")) items = items.filter((l) => l.courseId === Number(q.get("courseId")));
      if (q.get("status")) items = items.filter((l) => l.status === q.get("status"));
      return [200, list(items, q)];
    }
    case "assignments": {
      if (id) { const a = assignments.find((x) => x.id === id); return a ? [200, a] : [404, { message: "not found" }]; }
      let items = assignments.slice();
      if (q.get("courseId")) items = items.filter((a) => a.courseId === Number(q.get("courseId")));
      return [200, list(items, q)];
    }
    case "channels": return [200, channels];
    case "enrollments": return [200, { enrollments, total: enrollments.length }];
    case "dashboard":
      switch (seg[1]) {
        case "stats": return [200, dashboardStats()];
        case "student-summary": return [200, studentSummary()];
        case "teacher-stats": return [200, dashboardStats()];
        case "recent-activity": return [200, recentActivity()];
        case "upcoming-lectures": return [200, lectures.filter((l) => l.status !== "recorded")];
        default: return [404, { message: "not found" }];
      }
    default: return [404, { message: "not found" }];
  }
}

export function installMockApi() {
  const real = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const u = new URL(url, window.location.origin);
    if (u.origin !== window.location.origin || !u.pathname.startsWith("/api/")) return real(input, init);
    const method = (init?.method || (typeof input !== "string" && !(input instanceof URL) ? input.method : "GET")).toUpperCase();
    let body: Json = {};
    try {
      const raw = init?.body ?? (typeof input !== "string" && !(input instanceof URL) ? await input.clone().text() : "");
      body = raw ? JSON.parse(String(raw)) : {};
    } catch { body = {}; }
    await new Promise((r) => setTimeout(r, 80));
    const [status, data] = route(method, u.pathname, u.searchParams, body);
    return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  };
}
