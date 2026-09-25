import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  useGetDashboardStats, useGetStudentSummary, useGetTeacherStats,
  useGetUpcomingLectures, useGetRecentActivity
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import Layout from "@/components/Layout";
import {
  BookOpen, Video, Users, ClipboardList, TrendingUp, Clock,
  Plus, ArrowRight, Flame, Star, Zap, Award, CheckCircle, AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

function StatCard({ label, labelAr, value, icon: Icon, gradient }: any) {
  return (
    <div className={cn("rounded-xl p-4 text-white relative overflow-hidden", gradient)}>
      <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full" />
      <div className="absolute -right-2 -bottom-6 w-16 h-16 bg-white/5 rounded-full" />
      <Icon className="w-5 h-5 opacity-80 mb-3" />
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-sm font-medium opacity-90 mt-0.5">{label}</p>
      <p className="text-xs opacity-60 font-medium" dir="rtl">{labelAr}</p>
    </div>
  );
}

function StreakWidget({ days = 7 }: { days?: number }) {
  return (
    <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-4 text-white">
      <div className="flex items-center gap-2 mb-2">
        <Flame className="w-5 h-5" />
        <span className="font-bold text-lg">{days} Day Streak</span>
      </div>
      <p className="text-xs opacity-80">Keep going! You're on fire 🔥</p>
      <p className="text-xs opacity-60 mt-0.5" dir="rtl">استمر! أنت رائع</p>
      <div className="flex gap-1.5 mt-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "flex-1 h-2 rounded-full",
              i < days ? "bg-white" : "bg-white/20"
            )}
          />
        ))}
      </div>
    </div>
  );
}

function ActivityFeed({ activities }: { activities: any[] }) {
  if (!activities?.length) {
    return (
      <div className="text-center py-10 text-muted-foreground text-sm">
        <Zap className="w-10 h-10 mx-auto mb-2 opacity-20" />
        <p>No recent activity</p>
      </div>
    );
  }
  return (
    <div className="space-y-1">
      {activities.map((a) => (
        <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/40 transition-colors">
          <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center shrink-0 mt-0.5">
            <CheckCircle className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-foreground leading-snug">{a.description}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {format(new Date(a.createdAt), "MMM d, h:mm a")}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function LeaderboardWidget() {
  const leaders = [
    { name: "Ahmed Hassan", score: 2840, badge: "🥇" },
    { name: "Sara Ibrahim", score: 2650, badge: "🥈" },
    { name: "Omar Khaled", score: 2410, badge: "🥉" },
    { name: "Nour Mahmoud", score: 2200, badge: "4th" },
    { name: "Yasmine Ali", score: 1980, badge: "5th" },
  ];
  return (
    <div className="bg-card border border-card-border rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Award className="w-4 h-4 text-amber-500" />
        <h3 className="font-semibold text-sm text-foreground">Weekly Leaderboard</h3>
      </div>
      <div className="space-y-2">
        {leaders.map((l, i) => (
          <div key={l.name} className="flex items-center gap-2.5">
            <span className="text-sm w-6 text-center">{l.badge}</span>
            <Avatar className="w-6 h-6">
              <AvatarFallback className="text-[9px] bg-primary/10 text-primary font-bold">
                {l.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-foreground flex-1 truncate">{l.name}</span>
            <span className="text-xs font-bold text-primary">{l.score.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats } = useGetDashboardStats();
  const { data: studentSummary } = useGetStudentSummary(
    { studentId: user?.id },
    { query: { enabled: user?.role === "student" } }
  );
  const { data: teacherStats } = useGetTeacherStats(
    { teacherId: user?.id },
    { query: { enabled: user?.role === "teacher" } }
  );
  const { data: upcomingLectures } = useGetUpcomingLectures({ limit: 5, userId: user?.id });
  const { data: recentActivity } = useGetRecentActivity({ limit: 6, userId: user?.id });

  const isTeacher = user?.role === "teacher";
  const isAdmin = user?.role === "admin";
  const isStudent = user?.role === "student";

  const rightPanel = (
    <>
      <StreakWidget days={5} />
      <LeaderboardWidget />
    </>
  );

  return (
    <Layout rightPanel={rightPanel}>
      <div className="max-w-3xl mx-auto px-4 py-6 pb-20 md:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-extrabold text-foreground">
              Welcome back, <span className="text-primary">{user?.name?.split(" ")[0]}</span> 👋
            </h1>
            {user?.nameAr && (
              <p className="text-sm text-muted-foreground mt-0.5" dir="rtl">مرحباً، {user.nameAr}</p>
            )}
            <p className="text-xs text-muted-foreground capitalize mt-0.5">{user?.role} Dashboard</p>
          </div>
          {isTeacher && (
            <div className="flex gap-2">
              <Link href="/courses/new">
                <Button size="sm" variant="outline" className="h-8 text-xs rounded-full px-3">
                  <Plus className="w-3.5 h-3.5 mr-1" /> Course
                </Button>
              </Link>
              <Link href="/lectures/new">
                <Button size="sm" className="h-8 text-xs rounded-full px-3">
                  <Plus className="w-3.5 h-3.5 mr-1" /> Lecture
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Stat cards (gradient style) */}
        {(isAdmin || isTeacher) && stats && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            <StatCard label="Students" labelAr="الطلاب" value={stats.totalStudents} icon={Users} gradient="bg-gradient-to-br from-blue-500 to-blue-600" />
            <StatCard label="Courses" labelAr="المقررات" value={stats.totalCourses} icon={BookOpen} gradient="bg-gradient-to-br from-primary to-primary/80" />
            <StatCard label="Lectures" labelAr="المحاضرات" value={stats.totalLectures} icon={Video} gradient="bg-gradient-to-br from-purple-500 to-purple-600" />
            <StatCard label="Live Now" labelAr="مباشر" value={stats.activeLiveLectures} icon={Zap} gradient="bg-gradient-to-br from-red-500 to-red-600" />
          </div>
        )}
        {isTeacher && teacherStats && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            <StatCard label="My Students" labelAr="طلابي" value={teacherStats.totalStudents} icon={Users} gradient="bg-gradient-to-br from-blue-500 to-blue-600" />
            <StatCard label="My Courses" labelAr="مقرراتي" value={teacherStats.totalCourses} icon={BookOpen} gradient="bg-gradient-to-br from-primary to-primary/80" />
            <StatCard label="My Lectures" labelAr="محاضراتي" value={teacherStats.totalLectures} icon={Video} gradient="bg-gradient-to-br from-purple-500 to-purple-600" />
            <StatCard label="Pending Grading" labelAr="للتصحيح" value={teacherStats.pendingGrading} icon={ClipboardList} gradient="bg-gradient-to-br from-amber-500 to-amber-600" />
          </div>
        )}
        {isStudent && studentSummary && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            <StatCard label="Enrolled" labelAr="مسجل" value={studentSummary.enrolledCourses} icon={BookOpen} gradient="bg-gradient-to-br from-primary to-primary/80" />
            <StatCard label="Completed" labelAr="مكتمل" value={studentSummary.completedCourses} icon={TrendingUp} gradient="bg-gradient-to-br from-green-500 to-green-600" />
            <StatCard label="Upcoming" labelAr="القادمة" value={studentSummary.upcomingLectures?.length ?? 0} icon={Video} gradient="bg-gradient-to-br from-purple-500 to-purple-600" />
            <StatCard label="Pending HW" labelAr="واجبات" value={studentSummary.pendingAssignments?.length ?? 0} icon={ClipboardList} gradient="bg-gradient-to-br from-amber-500 to-amber-600" />
          </div>
        )}

        {/* Overall progress (student) */}
        {isStudent && studentSummary && (
          <div className="bg-card border border-card-border rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="font-semibold text-sm text-foreground">Overall Progress</p>
                <p className="text-xs text-muted-foreground" dir="rtl">التقدم الإجمالي</p>
              </div>
              <span className="text-xl font-extrabold text-primary">
                {studentSummary.overallProgress?.toFixed(0)}%
              </span>
            </div>
            <Progress value={studentSummary.overallProgress ?? 0} className="h-2.5 rounded-full" />
            <p className="text-xs text-muted-foreground mt-2">Across all enrolled courses</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {/* Upcoming Lectures */}
          <div className="bg-card border border-card-border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-border">
              <div>
                <h2 className="font-semibold text-sm text-foreground">Upcoming Lectures</h2>
                <p className="text-xs text-muted-foreground" dir="rtl">المحاضرات القادمة</p>
              </div>
              <Link href="/lectures">
                <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-primary">
                  All <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
            <div className="divide-y divide-border">
              {upcomingLectures?.lectures?.length ? upcomingLectures.lectures.slice(0, 4).map((l) => (
                <Link key={l.id} href={`/lectures/${l.id}`}>
                  <div className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40 transition-colors cursor-pointer">
                    <div className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                      l.status === "live" ? "bg-red-100 text-red-500" : "bg-primary/10 text-primary"
                    )}>
                      {l.status === "live" ? <Zap className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{l.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{l.courseName}</p>
                      {l.scheduledAt && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {format(new Date(l.scheduledAt), "MMM d, h:mm a")}
                        </p>
                      )}
                    </div>
                    {l.status === "live" ? (
                      <span className="live-badge shrink-0">LIVE</span>
                    ) : (
                      <Badge variant="secondary" className="text-xs shrink-0 capitalize">{l.status}</Badge>
                    )}
                  </div>
                </Link>
              )) : (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <Video className="w-10 h-10 mb-2 opacity-20" />
                  <p className="text-sm">No upcoming lectures</p>
                </div>
              )}
            </div>
          </div>

          {/* Pending Assignments / Activity */}
          <div className="bg-card border border-card-border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-border">
              <div>
                <h2 className="font-semibold text-sm text-foreground">
                  {isStudent ? "Pending Assignments" : "Recent Activity"}
                </h2>
                <p className="text-xs text-muted-foreground" dir="rtl">
                  {isStudent ? "الواجبات المعلقة" : "النشاط الأخير"}
                </p>
              </div>
              {isStudent && (
                <Link href="/assignments">
                  <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-primary">
                    All <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              )}
            </div>
            <div className="p-2">
              {isStudent && studentSummary?.pendingAssignments?.length ? (
                <div className="divide-y divide-border">
                  {studentSummary.pendingAssignments.slice(0, 4).map((a) => (
                    <Link key={a.id} href={`/assignments/${a.id}`}>
                      <div className="flex items-center gap-3 px-2 py-3 hover:bg-muted/40 rounded-lg transition-colors cursor-pointer">
                        <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{a.title}</p>
                          <p className="text-xs text-muted-foreground truncate">{a.courseName}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[10px] text-destructive font-semibold uppercase">Due</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(a.dueDate), "MMM d")}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <ActivityFeed activities={recentActivity?.activities ?? []} />
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
