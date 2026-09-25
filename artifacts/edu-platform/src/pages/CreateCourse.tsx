import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateCourse } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { ArrowLeft, AlertCircle } from "lucide-react";

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "Arabic", "English", "History", "Geography", "Computer Science"];
const GRADES = ["Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6","Grade 7","Grade 8","Grade 9","Grade 10","Grade 11","Grade 12"];

export default function CreateCourse() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ title: "", titleAr: "", description: "", descriptionAr: "", subject: "", gradeLevel: "", price: "", isPublished: false });
  const [error, setError] = useState("");

  const createMutation = useCreateCourse({
    mutation: {
      onSuccess: (course) => navigate(`/courses/${course.id}`),
      onError: (err: any) => setError(err?.message ?? "Failed to create course"),
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    createMutation.mutate({
      data: {
        title: form.title,
        titleAr: form.titleAr || undefined,
        description: form.description || undefined,
        descriptionAr: form.descriptionAr || undefined,
        subject: form.subject,
        gradeLevel: form.gradeLevel,
        price: form.price ? parseFloat(form.price) : undefined,
        isPublished: form.isPublished,
      },
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
        <Link href="/courses">
          <Button variant="ghost" size="sm" className="mb-4 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-foreground mb-6">Create New Course</h1>

        <Card className="border-border">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Course Title (English)</Label>
                  <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="Mathematics - Grade 10" />
                </div>
                <div className="space-y-2">
                  <Label>Course Title (Arabic)</Label>
                  <Input value={form.titleAr} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} placeholder="رياضيات - الصف العاشر" dir="rtl" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description (English)</Label>
                <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} placeholder="Describe your course..." />
              </div>
              <div className="space-y-2">
                <Label>Description (Arabic)</Label>
                <Textarea value={form.descriptionAr} onChange={e => setForm(f => ({ ...f, descriptionAr: e.target.value }))} rows={3} placeholder="وصف المقرر..." dir="rtl" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Select value={form.subject} onValueChange={v => setForm(f => ({ ...f, subject: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                    <SelectContent>{SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Grade Level</Label>
                  <Select value={form.gradeLevel} onValueChange={v => setForm(f => ({ ...f, gradeLevel: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger>
                    <SelectContent>{GRADES.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Price (EGP) — leave empty for free</Label>
                <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0" min="0" />
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={form.isPublished} onCheckedChange={v => setForm(f => ({ ...f, isPublished: v }))} />
                <Label>Publish immediately</Label>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>
              )}
              <Button type="submit" className="w-full font-semibold" disabled={createMutation.isPending || !form.subject || !form.gradeLevel}>
                {createMutation.isPending ? "Creating..." : "Create Course"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
