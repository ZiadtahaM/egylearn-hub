import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateLecture, useListCourses } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { ArrowLeft, AlertCircle } from "lucide-react";

export default function CreateLecture() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ courseId: "", title: "", titleAr: "", description: "", scheduledAt: "", duration: "" });
  const [error, setError] = useState("");

  const { data: coursesData } = useListCourses({ limit: 50, page: 1 });

  const createMutation = useCreateLecture({
    mutation: {
      onSuccess: (l) => navigate(`/lectures/${l.id}`),
      onError: (err: any) => setError(err?.message ?? "Failed to create lecture"),
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    createMutation.mutate({
      data: {
        courseId: parseInt(form.courseId),
        title: form.title,
        titleAr: form.titleAr || undefined,
        description: form.description || undefined,
        scheduledAt: form.scheduledAt || undefined,
        duration: form.duration ? parseInt(form.duration) : undefined,
      },
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
        <Link href="/lectures">
          <Button variant="ghost" size="sm" className="mb-4 -ml-2"><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>
        </Link>
        <h1 className="text-2xl font-bold text-foreground mb-6">Schedule New Lecture</h1>
        <Card className="border-border">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label>Course</Label>
                <Select value={form.courseId} onValueChange={v => setForm(f => ({ ...f, courseId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select a course" /></SelectTrigger>
                  <SelectContent>
                    {coursesData?.courses.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.title}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title (English)</Label>
                  <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="Introduction to Algebra" />
                </div>
                <div className="space-y-2">
                  <Label>Title (Arabic)</Label>
                  <Input value={form.titleAr} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} placeholder="مقدمة في الجبر" dir="rtl" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} placeholder="What will be covered in this lecture?" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Scheduled Date & Time</Label>
                  <Input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>Duration (minutes)</Label>
                  <Input type="number" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} placeholder="60" min="15" max="240" />
                </div>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>
              )}
              <Button type="submit" className="w-full font-semibold" disabled={createMutation.isPending || !form.courseId}>
                {createMutation.isPending ? "Scheduling..." : "Schedule Lecture"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
