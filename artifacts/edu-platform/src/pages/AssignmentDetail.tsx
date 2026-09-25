import { useRoute, Link } from "wouter";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useGetAssignment, useSubmitAssignment, useGradeSubmission } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import Layout from "@/components/Layout";
import { ArrowLeft, ClipboardList, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function AssignmentDetail() {
  const [, params] = useRoute("/assignments/:id");
  const id = parseInt(params?.id ?? "0");
  const { user } = useAuth();
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [gradeScore, setGradeScore] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [gradeSubId, setGradeSubId] = useState<number | null>(null);

  const { data: assignment, isLoading } = useGetAssignment(id, { query: { enabled: !!id } });

  const submitMutation = useSubmitAssignment({
    mutation: {
      onSuccess: () => setSubmitted(true),
    },
  });

  const gradeMutation = useGradeSubmission({
    mutation: {
      onSuccess: () => {},
    },
  });

  if (isLoading) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="h-48 bg-muted animate-pulse rounded-xl" />
      </div>
    </Layout>
  );

  if (!assignment) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-6 py-8 text-center">
        <p className="text-muted-foreground">Assignment not found</p>
        <Link href="/assignments"><Button variant="outline" className="mt-4">Back</Button></Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-8">
        <Link href="/assignments">
          <Button variant="ghost" size="sm" className="mb-4 -ml-2"><ArrowLeft className="w-4 h-4 mr-1" /> Assignments</Button>
        </Link>

        <Card className="border-border mb-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center shrink-0">
                <ClipboardList className="w-6 h-6 text-amber-600" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-foreground mb-1">{assignment.title}</h1>
                {assignment.titleAr && <p className="text-muted-foreground mb-2" dir="rtl">{assignment.titleAr}</p>}
                {assignment.courseName && <Badge variant="secondary" className="mb-3">{assignment.courseName}</Badge>}
                {assignment.description && <p className="text-muted-foreground leading-relaxed">{assignment.description}</p>}
                <div className="flex gap-4 mt-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Due: {format(new Date(assignment.dueDate), "MMM d, yyyy · h:mm a")}</span>
                  <span>Max Score: {assignment.maxScore} pts</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit section (for students) */}
        {user?.role === "student" && (
          <Card className="border-border mb-6">
            <CardHeader><CardTitle className="text-base">Your Submission</CardTitle></CardHeader>
            <CardContent>
              {submitted ? (
                <div className="flex items-center gap-2 text-green-600 font-medium">
                  <CheckCircle className="w-5 h-5" /> Submitted successfully!
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Your Answer</Label>
                    <Textarea value={answer} onChange={e => setAnswer(e.target.value)} rows={6} placeholder="Write your answer here..." />
                  </div>
                  <Button
                    onClick={() => submitMutation.mutate({ id: assignment.id, data: { content: answer } })}
                    disabled={!answer.trim() || submitMutation.isPending}
                    className="font-semibold"
                  >
                    {submitMutation.isPending ? "Submitting..." : "Submit Assignment"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Grade section (for teachers) */}
        {(user?.role === "teacher" || user?.role === "admin") && (
          <Card className="border-border">
            <CardHeader><CardTitle className="text-base">Grade Submissions</CardTitle></CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                <p>{assignment.submissionCount ?? 0} submissions received · {assignment.gradedCount ?? 0} graded</p>
              </div>
              <div className="mt-4 space-y-3">
                <div className="space-y-2">
                  <Label>Submission ID</Label>
                  <Input type="number" placeholder="Submission ID" value={gradeSubId ?? ""} onChange={e => setGradeSubId(parseInt(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Score</Label>
                  <Input type="number" placeholder={`0 - ${assignment.maxScore}`} value={gradeScore} onChange={e => setGradeScore(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Feedback</Label>
                  <Textarea value={gradeFeedback} onChange={e => setGradeFeedback(e.target.value)} rows={3} placeholder="Feedback for student..." />
                </div>
                <Button
                  onClick={() => {
                    if (gradeSubId) {
                      gradeMutation.mutate({ id: assignment.id, data: { submissionId: gradeSubId, score: parseFloat(gradeScore), feedback: gradeFeedback } });
                    }
                  }}
                  disabled={!gradeSubId || !gradeScore || gradeMutation.isPending}
                  className="font-semibold"
                >
                  {gradeMutation.isPending ? "Grading..." : "Submit Grade"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
