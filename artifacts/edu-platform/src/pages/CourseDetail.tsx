import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetCourse, useCreateEnrollment } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import Layout from "@/components/Layout";
import { BookOpen, Video, Users, Clock, CheckCircle, ArrowLeft, Play, Lock } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export default function CourseDetail() {
  const [, params] = useRoute("/courses/:id");
  const id = parseInt(params?.id ?? "0");
  const { user } = useAuth();
  const [enrolled, setEnrolled] = useState(false);

  const { data: course, isLoading } = useGetCourse(id, { query: { enabled: !!id } });

  const enrollMutation = useCreateEnrollment({
    mutation: {
      onSuccess: () => setEnrolled(true),
    },
  });

  if (isLoading) return (
    <Layout>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="h-64 bg-muted animate-pulse rounded-xl mb-6" />
        <div className="h-8 bg-muted animate-pulse rounded w-2/3 mb-4" />
        <div className="h-4 bg-muted animate-pulse rounded w-full mb-2" />
      </div>
    </Layout>
  );

  if (!course) return (
    <Layout>
      <div className="max-w-4xl mx-auto px-6 py-8 text-center">
        <p className="text-muted-foreground">Course not found</p>
        <Link href="/courses"><Button variant="outline" className="mt-4">Back to Courses</Button></Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        <Link href="/courses">
          <Button variant="ghost" size="sm" className="mb-4 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> All Courses
          </Button>
        </Link>

        {/* Hero */}
        <div className="bg-gradient-to-br from-primary to-primary/70 rounded-2xl p-8 text-primary-foreground mb-6">
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge className="bg-white/20 text-white border-0">{course.subject}</Badge>
            <Badge className="bg-white/20 text-white border-0">{course.gradeLevel}</Badge>
            {course.isPublished && <Badge className="bg-green-500 text-white border-0">Published</Badge>}
          </div>
          <h1 className="text-3xl font-extrabold mb-2">{course.title}</h1>
          {course.titleAr && <p className="text-primary-foreground/70 text-lg mb-3" dir="rtl">{course.titleAr}</p>}
          {course.description && <p className="text-primary-foreground/80 leading-relaxed">{course.description}</p>}
          <div className="flex flex-wrap gap-6 mt-6 text-sm text-primary-foreground/70">
            <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {course.enrollmentCount ?? 0} students</span>
            <span className="flex items-center gap-1.5"><Video className="w-4 h-4" /> {course.lectureCount ?? 0} lectures</span>
            {course.teacherName && <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> by {course.teacherName}</span>}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="md:col-span-2 space-y-6">
            {/* Lectures list */}
            <Card className="border-border">
              <CardHeader><CardTitle className="text-base">Lectures</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {(course as any).lectures?.length ? (course as any).lectures.map((l: any, i: number) => (
                  <Link key={l.id} href={`/lectures/${l.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors group">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold text-primary">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">{l.title}</p>
                        {l.scheduledAt && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {format(new Date(l.scheduledAt), "MMM d, h:mm a")}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0">
                        {l.status === "live" ? <Play className="w-4 h-4 text-red-500" /> :
                         l.status === "recorded" ? <Play className="w-4 h-4 text-primary" /> :
                         <Clock className="w-4 h-4 text-muted-foreground" />}
                      </div>
                      <Badge variant={l.status === "live" ? "default" : "secondary"} className="text-xs shrink-0">{l.status}</Badge>
                    </div>
                  </Link>
                )) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <Video className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    No lectures yet
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="border-border sticky top-6">
              <CardContent className="p-5">
                <div className="text-3xl font-extrabold text-primary mb-4">
                  {course.price ? `${course.price} EGP` : "Free"}
                </div>
                {user && !enrolled ? (
                  <Button
                    className="w-full font-semibold"
                    onClick={() => enrollMutation.mutate({ data: { studentId: user.id, courseId: course.id } })}
                    disabled={enrollMutation.isPending}
                  >
                    {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
                  </Button>
                ) : enrolled ? (
                  <div className="flex items-center gap-2 text-green-600 font-medium text-sm justify-center py-2">
                    <CheckCircle className="w-4 h-4" /> Enrolled Successfully
                  </div>
                ) : (
                  <Link href="/login">
                    <Button className="w-full font-semibold">Sign In to Enroll</Button>
                  </Link>
                )}
                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Grade Level</span>
                    <span className="font-medium">{course.gradeLevel}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Subject</span>
                    <span className="font-medium">{course.subject}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Lectures</span>
                    <span className="font-medium">{course.lectureCount ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Students</span>
                    <span className="font-medium">{course.enrollmentCount ?? 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
