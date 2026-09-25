import { useState } from "react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useListCourses } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { useAuth } from "@/lib/auth";
import {
  BookOpen, Search, Users, Plus, Eye, ArrowUp, Star,
  SlidersHorizontal, X, Play, Grid3X3, List
} from "lucide-react";
import { cn } from "@/lib/utils";

const SUBJECTS = [
  { id: "", label: "All", emoji: "✨" },
  { id: "Mathematics", label: "Math", emoji: "➕" },
  { id: "Physics", label: "Physics", emoji: "⚛️" },
  { id: "Chemistry", label: "Chemistry", emoji: "🧪" },
  { id: "Biology", label: "Biology", emoji: "🧬" },
  { id: "Arabic", label: "Arabic", emoji: "ع" },
  { id: "English", label: "English", emoji: "🇬🇧" },
  { id: "History", label: "History", emoji: "📜" },
  { id: "Geography", label: "Geography", emoji: "🌍" },
  { id: "Computer Science", label: "CS", emoji: "💻" },
];

const GRADES = [
  { id: "", label: "All Grades" },
  { id: "primary", label: "Primary (1–6)", grades: ["Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6"] },
  { id: "preparatory", label: "Preparatory (7–9)", grades: ["Grade 7","Grade 8","Grade 9"] },
  { id: "secondary", label: "Secondary (10–12)", grades: ["Grade 10","Grade 11","Grade 12"] },
];

const SUBJECT_COLORS: Record<string, string> = {
  Mathematics: "from-blue-500 to-blue-600",
  Physics: "from-purple-500 to-purple-600",
  Chemistry: "from-green-500 to-emerald-600",
  Biology: "from-teal-500 to-teal-600",
  Arabic: "from-orange-500 to-orange-600",
  English: "from-red-500 to-rose-600",
  History: "from-amber-500 to-amber-600",
  Geography: "from-lime-500 to-lime-600",
  "Computer Science": "from-indigo-500 to-indigo-600",
};

function CourseGridCard({ course }: { course: any }) {
  const colorClass = SUBJECT_COLORS[course.subject] || "from-primary to-primary/80";
  const randomViews = ((course.id * 137 + 521) % 900) + 100;

  return (
    <Link href={`/courses/${course.id}`}>
      <div className="feed-card overflow-hidden group cursor-pointer h-full flex flex-col">
        {/* Thumbnail */}
        <div className={cn("relative h-40 bg-gradient-to-br flex items-center justify-center shrink-0", colorClass)}>
          <BookOpen className="w-10 h-10 text-white/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

          <div className="absolute top-2.5 left-2.5 flex gap-1.5 flex-wrap">
            <Badge className="bg-black/50 text-white border-0 text-[10px] px-2 backdrop-blur-sm">{course.subject}</Badge>
          </div>
          {course.isPublished && (
            <span className="live-badge absolute top-2.5 right-2.5 text-[10px]">LIVE</span>
          )}

          {/* Play on hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/40">
              <Play className="w-4 h-4 text-white fill-white ml-0.5" />
            </div>
          </div>

          <div className="absolute bottom-2.5 left-2.5 right-2.5">
            <p className="text-white text-sm font-bold line-clamp-2 drop-shadow-sm leading-snug">{course.title}</p>
          </div>
        </div>

        {/* Body */}
        <div className="p-3 flex flex-col flex-1">
          {course.titleAr && (
            <p className="text-xs text-muted-foreground mb-2 font-medium leading-snug" dir="rtl">{course.titleAr}</p>
          )}

          <div className="flex items-center gap-1.5 mb-auto">
            <Avatar className="w-5 h-5">
              <AvatarFallback className="text-[9px] bg-primary/10 text-primary font-bold">
                {course.teacherName?.charAt(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground truncate">{course.teacherName}</span>
            {course.gradeLevel && (
              <Badge variant="outline" className="ml-auto text-[9px] px-1.5 shrink-0">{course.gradeLevel}</Badge>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2.5 border-t border-border mt-2.5">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Users className="w-3 h-3" />
              {course.enrollmentCount ?? 0}
            </span>
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Eye className="w-3 h-3" />
              {randomViews}
            </span>
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {(4 + (course.id % 10) * 0.1).toFixed(1)}
            </span>
            <span className="ml-auto font-bold text-primary text-xs">
              {course.price ? `${course.price} EGP` : "Free"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function CourseListCard({ course }: { course: any }) {
  const colorClass = SUBJECT_COLORS[course.subject] || "from-primary to-primary/80";
  return (
    <Link href={`/courses/${course.id}`}>
      <div className="feed-card flex overflow-hidden group cursor-pointer">
        <div className={cn("w-24 md:w-32 h-24 bg-gradient-to-br flex items-center justify-center shrink-0 relative", colorClass)}>
          <BookOpen className="w-8 h-8 text-white/25" />
          {course.isPublished && (
            <span className="live-badge absolute top-1.5 left-1.5 text-[9px]">LIVE</span>
          )}
        </div>
        <div className="flex-1 p-3 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-start gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">{course.title}</p>
                {course.titleAr && <p className="text-xs text-muted-foreground" dir="rtl">{course.titleAr}</p>}
              </div>
              <Badge variant="outline" className="text-[10px] px-1.5 shrink-0">{course.subject}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-muted-foreground truncate">{course.teacherName}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="w-3 h-3" /> {course.enrollmentCount ?? 0}
            </span>
            <span className="ml-auto font-bold text-primary text-sm">
              {course.price ? `${course.price} EGP` : "Free"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function Courses() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeStage, setGradeStage] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  const gradeLevel = gradeStage === "primary" ? undefined : gradeStage === "preparatory" ? "Grade 9" : gradeStage === "secondary" ? "Grade 12" : undefined;

  const { data, isLoading } = useListCourses({
    search: search || undefined,
    subject: subject || undefined,
    page: 1,
    limit: 24,
  });

  const hasFilters = !!(search || subject || gradeStage);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-6 pb-20 md:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-extrabold text-foreground">Explore Courses</h1>
            <p className="text-sm text-muted-foreground" dir="rtl">اكتشف المقررات</p>
          </div>
          <div className="flex items-center gap-2">
            {(user?.role === "teacher" || user?.role === "admin") && (
              <Link href="/courses/new">
                <Button size="sm" className="h-8 text-xs rounded-full px-4">
                  <Plus className="w-3.5 h-3.5 mr-1" /> Create
                </Button>
              </Link>
            )}
            {/* View mode toggle (Instagram-style) */}
            <div className="flex items-center bg-muted rounded-lg p-0.5">
              <button
                onClick={() => setViewMode("grid")}
                className={cn("p-1.5 rounded-md transition-colors", viewMode === "grid" ? "bg-card shadow-xs text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn("p-1.5 rounded-md transition-colors", viewMode === "list" ? "bg-card shadow-xs text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search courses, teachers, topics..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 h-10 rounded-xl bg-card border-card-border"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors",
              showFilters || hasFilters ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Subject filter (Instagram explore-style pills) */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
          {SUBJECTS.map(({ id, label, emoji }) => (
            <button
              key={id}
              onClick={() => setSubject(id)}
              className={cn(
                "shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all duration-150 whitespace-nowrap",
                subject === id
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card border-card-border text-foreground hover:border-primary/40 hover:text-primary"
              )}
            >
              <span>{emoji}</span>
              {label}
            </button>
          ))}
        </div>

        {/* Grade filter (collapsible) */}
        {showFilters && (
          <div className="bg-card border border-card-border rounded-xl p-4 mb-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">Filter by Stage</p>
              {hasFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-7 text-muted-foreground"
                  onClick={() => { setSearch(""); setSubject(""); setGradeStage(""); }}
                >
                  <X className="w-3.5 h-3.5 mr-1" /> Clear all
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {GRADES.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setGradeStage(id)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                    gradeStage === id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted text-foreground border-border hover:border-primary/40"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results count */}
        {data && (
          <p className="text-xs text-muted-foreground mb-4">
            {data.total} courses {subject ? `in ${subject}` : ""} {search ? `matching "${search}"` : ""}
          </p>
        )}

        {/* Results grid / list */}
        {isLoading ? (
          <div className={cn(viewMode === "grid" ? "grid sm:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3")}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={cn("bg-muted rounded-xl animate-pulse", viewMode === "grid" ? "h-64" : "h-24")} />
            ))}
          </div>
        ) : data?.courses.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="font-semibold">No courses found</p>
            <p className="text-sm mt-1">Try adjusting your filters</p>
            {hasFilters && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4 rounded-full"
                onClick={() => { setSearch(""); setSubject(""); setGradeStage(""); }}
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.courses.map(course => <CourseGridCard key={course.id} course={course} />)}
          </div>
        ) : (
          <div className="space-y-3">
            {data?.courses.map(course => <CourseListCard key={course.id} course={course} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}
