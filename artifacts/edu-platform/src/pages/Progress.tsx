import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useGetProgress, useListEnrollments } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import Layout from "@/components/Layout";
import { TrendingUp, BookOpen, CheckCircle, Clock } from "lucide-react";

export default function Progress() {
  const { user } = useAuth();

  const { data: progressData } = useGetProgress({ studentId: user?.id });
  const { data: enrollmentsData } = useListEnrollments({ studentId: user?.id });

  const totalWatched = progressData?.progress.filter(p => p.watched).length ?? 0;
  const totalLectures = progressData?.progress.length ?? 0;
  const overallPct = totalLectures > 0 ? (totalWatched / totalLectures) * 100 : 0;

  const courseProgress: Record<string, { total: number; watched: number; title: string }> = {};
  progressData?.progress.forEach(p => {
    const cid = String(p.courseId ?? "other");
    if (!courseProgress[cid]) courseProgress[cid] = { total: 0, watched: 0, title: `Course ${cid}` };
    courseProgress[cid].total++;
    if (p.watched) courseProgress[cid].watched++;
  });

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">My Progress</h1>
          <p className="text-muted-foreground" dir="rtl">تقدمي الدراسي</p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Enrolled Courses", labelAr: "المقررات المسجلة", value: enrollmentsData?.enrollments.length ?? 0, icon: BookOpen, color: "bg-primary" },
            { label: "Lectures Watched", labelAr: "محاضرات مشاهدة", value: totalWatched, icon: CheckCircle, color: "bg-green-500" },
            { label: "Total Lectures", labelAr: "إجمالي المحاضرات", value: totalLectures, icon: TrendingUp, color: "bg-blue-500" },
            { label: "Overall Progress", labelAr: "التقدم الكلي", value: `${overallPct.toFixed(0)}%`, icon: Clock, color: "bg-purple-500" },
          ].map(({ label, labelAr, value, icon: Icon, color }) => (
            <Card key={label} className="border-border">
              <CardContent className="p-5">
                <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-2xl font-extrabold text-foreground">{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
                <div className="text-xs text-muted-foreground" dir="rtl">{labelAr}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Overall progress bar */}
        <Card className="border-border mb-6">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">Overall Learning Progress</h3>
              <span className="text-primary font-bold text-lg">{overallPct.toFixed(0)}%</span>
            </div>
            <ProgressBar value={overallPct} className="h-3 mb-2" />
            <p className="text-sm text-muted-foreground">{totalWatched} of {totalLectures} lectures watched</p>
          </CardContent>
        </Card>

        {/* Enrollments */}
        {enrollmentsData?.enrollments.length ? (
          <Card className="border-border mb-6">
            <CardHeader><CardTitle className="text-base">Enrolled Courses</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {enrollmentsData.enrollments.map(enr => (
                <div key={enr.id}>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-sm text-foreground">{enr.courseName}</p>
                      <Badge variant="secondary" className="text-xs mt-0.5 capitalize">{enr.status}</Badge>
                    </div>
                    <span className="text-primary font-bold">{enr.progress?.toFixed(0) ?? 0}%</span>
                  </div>
                  <ProgressBar value={enr.progress ?? 0} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}

        {/* Lecture progress */}
        {progressData?.progress.length ? (
          <Card className="border-border">
            <CardHeader><CardTitle className="text-base">Lecture History</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {progressData.progress.map(p => (
                  <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${p.watched ? "bg-green-500" : "bg-muted-foreground/30"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{p.lectureTitle}</p>
                    </div>
                    <div className="shrink-0">
                      {p.watched ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <Clock className="w-4 h-4 text-muted-foreground/50" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No progress tracked yet</p>
            <p className="text-sm">Watch lectures to track your progress</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
