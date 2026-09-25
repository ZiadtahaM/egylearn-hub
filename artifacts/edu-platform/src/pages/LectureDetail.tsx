import { useRoute, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetLecture, useJoinLecture, useMarkLectureWatched } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import Layout from "@/components/Layout";
import { Video, Clock, Users, Play, ArrowLeft, ExternalLink } from "lucide-react";
import { format } from "date-fns";

export default function LectureDetail() {
  const [, params] = useRoute("/lectures/:id");
  const id = parseInt(params?.id ?? "0");
  const { user, isAuthenticated } = useAuth();

  const { data: lecture, isLoading } = useGetLecture(id, { query: { enabled: !!id } });

  const joinMutation = useJoinLecture({
    mutation: {
      onSuccess: (data) => {
        window.open(data.roomUrl, "_blank");
      },
    },
  });

  const watchedMutation = useMarkLectureWatched();

  if (isLoading) return (
    <Layout>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="h-64 bg-muted animate-pulse rounded-xl" />
      </div>
    </Layout>
  );

  if (!lecture) return (
    <Layout>
      <div className="max-w-4xl mx-auto px-6 py-8 text-center">
        <p className="text-muted-foreground">Lecture not found</p>
        <Link href="/lectures"><Button variant="outline" className="mt-4">Back to Lectures</Button></Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        <Link href="/lectures">
          <Button variant="ghost" size="sm" className="mb-4 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> All Lectures
          </Button>
        </Link>

        {/* Video area */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl overflow-hidden mb-6 aspect-video flex items-center justify-center relative">
          {lecture.status === "recorded" && lecture.recordingUrl ? (
            <video controls className="w-full h-full" onPlay={() => {
              if (isAuthenticated) watchedMutation.mutate({ data: { lectureId: lecture.id } });
            }}>
              <source src={lecture.recordingUrl} />
            </video>
          ) : lecture.status === "live" ? (
            <div className="text-center text-white">
              <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Play className="w-10 h-10 text-red-400 fill-red-400" />
              </div>
              <p className="text-xl font-bold mb-2">Live Session in Progress</p>
              <p className="text-gray-400 mb-6">Join now to participate</p>
              {isAuthenticated ? (
                <Button size="lg" className="bg-red-500 hover:bg-red-600 text-white font-bold"
                  onClick={() => joinMutation.mutate({ id: lecture.id })}
                  disabled={joinMutation.isPending}>
                  <Play className="w-4 h-4 mr-2 fill-white" />
                  {joinMutation.isPending ? "Joining..." : "Join Live Session"}
                </Button>
              ) : (
                <Link href="/login">
                  <Button size="lg" className="bg-red-500 hover:bg-red-600 text-white font-bold">Sign In to Join</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="text-center text-white">
              <Video className="w-20 h-20 mx-auto mb-4 text-gray-600" />
              <p className="text-xl font-bold mb-2">Lecture Not Started Yet</p>
              {lecture.scheduledAt && (
                <p className="text-gray-400">Scheduled for {format(new Date(lecture.scheduledAt), "MMMM d, yyyy · h:mm a")}</p>
              )}
            </div>
          )}

          <Badge className={`absolute top-4 left-4 text-sm px-3 py-1 ${
            lecture.status === "live" ? "bg-red-500 text-white" :
            lecture.status === "recorded" ? "bg-green-500 text-white" :
            "bg-blue-500 text-white"
          }`}>
            {lecture.status === "live" && <span className="w-2 h-2 bg-white rounded-full animate-pulse inline-block mr-2" />}
            {lecture.status}
          </Badge>
        </div>

        {/* Info */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <h1 className="text-2xl font-bold text-foreground mb-2">{lecture.title}</h1>
            {lecture.titleAr && <p className="text-muted-foreground mb-3" dir="rtl">{lecture.titleAr}</p>}
            {lecture.description && <p className="text-muted-foreground leading-relaxed">{lecture.description}</p>}
            {lecture.courseName && (
              <div className="mt-4">
                <span className="text-sm text-muted-foreground">Part of: </span>
                <span className="text-sm font-medium text-primary">{lecture.courseName}</span>
              </div>
            )}
          </div>
          <Card className="border-border">
            <CardContent className="p-5 space-y-4">
              {lecture.scheduledAt && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Scheduled</p>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Clock className="w-4 h-4 text-primary" />
                    {format(new Date(lecture.scheduledAt), "MMM d, yyyy")}
                  </div>
                  <div className="text-sm text-muted-foreground ml-6">
                    {format(new Date(lecture.scheduledAt), "h:mm a")}
                  </div>
                </div>
              )}
              {lecture.duration && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Duration</p>
                  <p className="text-sm font-medium">{lecture.duration} minutes</p>
                </div>
              )}
              {lecture.viewerCount > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Viewers</p>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Users className="w-4 h-4 text-primary" /> {lecture.viewerCount}
                  </div>
                </div>
              )}
              {lecture.teacherName && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Teacher</p>
                  <p className="text-sm font-medium">{lecture.teacherName}</p>
                </div>
              )}
              {lecture.status === "upcoming" && isAuthenticated && (
                <Button className="w-full" onClick={() => joinMutation.mutate({ id: lecture.id })}>
                  <Clock className="w-4 h-4 mr-2" /> Set Reminder
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
