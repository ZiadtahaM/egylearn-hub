import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useListCourses, useGetDashboardStats } from "@workspace/api-client-react";
import {
  BookOpen, Video, Users, Star, ChevronRight, Award, Flame,
  TrendingUp, MessageSquare, ArrowUp, Eye, Clock, Sparkles,
  Play, Zap, Globe, GraduationCap
} from "lucide-react";
import Layout from "@/components/Layout";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { cn } from "@/lib/utils";

const FEED_TABS = [
  { id: "popular", label: "Popular", icon: Flame },
  { id: "new", label: "New", icon: Sparkles },
  { id: "live", label: "Live Now", icon: Zap },
];

const SUBJECTS = [
  { label: "All", color: "bg-primary text-primary-foreground" },
  { label: "Math", color: "bg-blue-500/10 text-blue-600 border-blue-200" },
  { label: "Physics", color: "bg-purple-500/10 text-purple-600 border-purple-200" },
  { label: "Chemistry", color: "bg-green-500/10 text-green-600 border-green-200" },
  { label: "Biology", color: "bg-teal-500/10 text-teal-600 border-teal-200" },
  { label: "Arabic", color: "bg-orange-500/10 text-orange-600 border-orange-200" },
  { label: "English", color: "bg-red-500/10 text-red-600 border-red-200" },
  { label: "History", color: "bg-amber-500/10 text-amber-700 border-amber-200" },
  { label: "CS", color: "bg-indigo-500/10 text-indigo-600 border-indigo-200" },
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

const GRADE_BADGES: Record<string, string> = {
  "Grade 1": "bg-pink-100 text-pink-700", "Grade 2": "bg-pink-100 text-pink-700",
  "Grade 3": "bg-pink-100 text-pink-700", "Grade 4": "bg-purple-100 text-purple-700",
  "Grade 5": "bg-purple-100 text-purple-700", "Grade 6": "bg-purple-100 text-purple-700",
  "Grade 7": "bg-blue-100 text-blue-700", "Grade 8": "bg-blue-100 text-blue-700",
  "Grade 9": "bg-blue-100 text-blue-700", "Grade 10": "bg-teal-100 text-teal-700",
  "Grade 11": "bg-teal-100 text-teal-700", "Grade 12": "bg-green-100 text-green-700",
};

function CourseCard({ course, votes, onVote }: {
  course: any;
  votes: Record<number, boolean>;
  onVote: (id: number) => void;
}) {
  const colorClass = SUBJECT_COLORS[course.subject] || "from-primary to-primary/80";
  const isVoted = votes[course.id];
  const enrolled = course.enrollmentCount ?? 0;
  const randomViews = ((course.id * 137 + 521) % 900) + 100;

  return (
    <div className="feed-card overflow-hidden group">
      {/* Thumbnail */}
      <div className={cn("h-44 bg-gradient-to-br relative flex items-center justify-center", colorClass)}>
        <BookOpen className="w-14 h-14 text-white/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          <Badge className="bg-black/50 text-white border-0 text-xs px-2 py-0.5 backdrop-blur-sm">
            {course.subject}
          </Badge>
          {course.gradeLevel && (
            <Badge className={cn("border-0 text-xs px-2 py-0.5", GRADE_BADGES[course.gradeLevel] || "bg-white/20 text-white")}>
              {course.gradeLevel}
            </Badge>
          )}
        </div>
        {course.isPublished && (
          <span className="live-badge absolute top-3 right-3">LIVE</span>
        )}

        {/* Play button overlay on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border-2 border-white/50">
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          </div>
        </div>

        {/* Bottom info */}
        <div className="absolute bottom-3 left-3 right-3">
          <p className="text-white font-bold text-sm line-clamp-2 drop-shadow-sm">{course.title}</p>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4">
        {course.titleAr && (
          <p className="text-xs text-muted-foreground mb-2 font-medium" dir="rtl">{course.titleAr}</p>
        )}

        {/* Teacher */}
        <div className="flex items-center gap-2 mb-3">
          <Avatar className="w-6 h-6">
            <AvatarFallback className="bg-primary/10 text-primary text-[9px] font-bold">
              {course.teacherName?.charAt(0)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground font-medium">{course.teacherName}</span>
          <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0">
            {course.price ? `${course.price} EGP` : "Free"}
          </Badge>
        </div>

        {/* Stats row + vote (Reddit-style) */}
        <div className="flex items-center gap-3 pt-3 border-t border-border">
          {/* Vote button */}
          <button
            onClick={() => onVote(course.id)}
            className={cn("vote-btn", isVoted && "upvoted")}
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>{(enrolled + (isVoted ? 1 : 0))}</span>
          </button>

          {/* Views */}
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="w-3 h-3" />
            {randomViews}
          </span>

          {/* Comments */}
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <MessageSquare className="w-3 h-3" />
            {((course.id * 17 + 3) % 40)}
          </span>

          {/* Go to course */}
          <Link href={`/courses/${course.id}`} className="ml-auto">
            <Button size="sm" variant="outline" className="h-7 text-xs px-3 rounded-full">
              Enroll <ChevronRight className="w-3 h-3 ml-0.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatsRibbon({ stats }: { stats: any }) {
  return (
    <div className="flex items-stretch gap-px rounded-xl overflow-hidden border border-border bg-border">
      {[
        { value: stats.totalStudents, label: "Students", icon: Users, color: "text-blue-500" },
        { value: stats.totalTeachers, label: "Teachers", icon: Award, color: "text-amber-500" },
        { value: stats.totalCourses, label: "Courses", icon: BookOpen, color: "text-primary" },
        { value: stats.totalLectures, label: "Lectures", icon: Video, color: "text-purple-500" },
      ].map(({ value, label, icon: Icon, color }) => (
        <div key={label} className="flex-1 bg-card flex flex-col items-center justify-center py-4 px-2 gap-1.5">
          <Icon className={cn("w-5 h-5", color)} />
          <p className="text-2xl font-extrabold text-foreground">{value.toLocaleString()}+</p>
          <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>
  );
}

function TrendingWidget() {
  const trending = [
    { subject: "Mathematics", count: "2.4k", growth: "+12%", color: "bg-blue-500" },
    { subject: "Physics", count: "1.8k", growth: "+8%", color: "bg-purple-500" },
    { subject: "Chemistry", count: "1.5k", growth: "+15%", color: "bg-green-500" },
    { subject: "Computer Science", count: "1.2k", growth: "+22%", color: "bg-indigo-500" },
    { subject: "English", count: "980", growth: "+6%", color: "bg-red-500" },
  ];
  return (
    <div className="bg-card border border-card-border rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-sm text-foreground">Trending Subjects</h3>
      </div>
      <div className="space-y-2.5">
        {trending.map(({ subject, count, growth, color }, i) => (
          <Link key={subject} href={`/courses?subject=${subject}`}>
            <div className="flex items-center gap-2.5 py-1 cursor-pointer hover:opacity-80 transition-opacity">
              <span className="text-xs text-muted-foreground w-4 font-medium">{i + 1}</span>
              <div className={cn("w-1.5 h-1.5 rounded-full", color)} />
              <span className="text-sm text-foreground font-medium flex-1">{subject}</span>
              <span className="text-xs text-muted-foreground">{count}</span>
              <span className="text-[10px] font-semibold text-green-500">{growth}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function QuickJoinWidget({ isAuthenticated }: { isAuthenticated: boolean }) {
  if (isAuthenticated) return null;
  return (
    <div className="bg-gradient-to-br from-primary to-primary/80 rounded-xl p-4 text-primary-foreground">
      <GraduationCap className="w-8 h-8 mb-3 opacity-80" />
      <h3 className="font-bold text-base mb-1">Join EduMisr</h3>
      <p className="text-xs opacity-80 mb-3">Thousands of Egyptian students learning together</p>
      <Link href="/register">
        <Button size="sm" className="w-full bg-white text-primary hover:bg-white/90 font-semibold text-xs h-8 rounded-full">
          Create Free Account
        </Button>
      </Link>
      <Link href="/login">
        <p className="text-center text-xs opacity-70 mt-2 hover:opacity-100 cursor-pointer">Already a member? Sign in</p>
      </Link>
    </div>
  );
}

function GradeWidget() {
  const grades = ["Primary (1-6)", "Preparatory (7-9)", "Secondary (10-12)"];
  const links = ["Grade 6", "Grade 9", "Grade 12"];
  return (
    <div className="bg-card border border-card-border rounded-xl p-4">
      <h3 className="font-semibold text-sm text-foreground mb-3">Browse by Stage</h3>
      <div className="space-y-2">
        {grades.map((g, i) => (
          <Link key={g} href={`/courses?gradeLevel=${encodeURIComponent(links[i])}`}>
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
              <span className="text-sm text-foreground">{g}</span>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState("popular");
  const [activeSubject, setActiveSubject] = useState("All");
  const [votes, setVotes] = useState<Record<number, boolean>>({});

  const { data: coursesData, isLoading } = useListCourses({
    limit: 12,
    page: 1,
    subject: activeSubject !== "All" ? activeSubject : undefined,
  });
  const { data: stats } = useGetDashboardStats();

  const handleVote = (id: number) => {
    setVotes(v => ({ ...v, [id]: !v[id] }));
  };

  const rightPanel = (
    <>
      <QuickJoinWidget isAuthenticated={isAuthenticated} />
      <TrendingWidget />
      <GradeWidget />
      {/* Footer links */}
      <div className="text-[10px] text-muted-foreground/60 leading-relaxed px-1">
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          {["About", "Privacy", "Terms", "Help", "Careers"].map(l => (
            <span key={l} className="hover:text-muted-foreground cursor-pointer">{l}</span>
          ))}
        </div>
        <p className="mt-2">© 2024 EduMisr · منصة التعليم في مصر</p>
      </div>
    </>
  );

  return (
    <Layout rightPanel={rightPanel}>
      <div className="max-w-2xl mx-auto px-4 py-6 pb-20 md:pb-6">
        {/* Hero banner (not-logged-in only) */}
        {!isAuthenticated && (
          <div className="relative mb-6 rounded-2xl overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-primary-foreground p-6 md:p-8">
            <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/5 rounded-full" />
            <div className="absolute -bottom-6 -left-6 w-28 h-28 bg-secondary/20 rounded-full" />
            <div className="relative">
              <Badge className="bg-secondary text-secondary-foreground text-xs mb-3 font-bold px-3 rounded-full">
                🇪🇬 #1 Platform in Egypt
              </Badge>
              <h1 className="text-2xl md:text-3xl font-extrabold mb-2 leading-tight">
                Learn Smarter.<br />
                <span className="text-secondary">Grow Faster.</span>
              </h1>
              <p className="text-sm text-primary-foreground/80 mb-4" dir="rtl">
                أفضل منصة تعليم إلكتروني في مصر — للطلاب والمعلمين وأولياء الأمور
              </p>
              <div className="flex gap-3 flex-wrap">
                <Link href="/register">
                  <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold rounded-full px-5">
                    Join Free <ChevronRight className="w-4 h-4 ml-0.5" />
                  </Button>
                </Link>
                <Link href="/courses">
                  <Button size="sm" variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-full px-5">
                    Browse Courses
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Stats ribbon */}
        {stats && <StatsRibbon stats={stats} />}

        {/* Feed controls */}
        <div className="mt-5 space-y-3">
          {/* Sort tabs (Reddit-style) */}
          <div className="flex items-center gap-1 bg-card border border-card-border rounded-xl p-1">
            {FEED_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-semibold transition-all duration-150",
                  tab === id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Subject filter pills (Instagram-style) */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {SUBJECTS.map(({ label, color }) => (
              <button
                key={label}
                onClick={() => setActiveSubject(label === "All" ? "All" : label)}
                className={cn(
                  "shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 whitespace-nowrap",
                  activeSubject === label || (label === "All" && activeSubject === "All")
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                )}
              >
                {label === "All" ? "All Subjects" : label}
              </button>
            ))}
          </div>
        </div>

        {/* Feed */}
        <div className="mt-4 space-y-4">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="feed-card overflow-hidden animate-pulse">
                <div className="h-44 bg-muted" />
                <div className="p-4 space-y-3">
                  <div className="h-3 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))
          ) : (coursesData?.courses?.length ?? 0) === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="font-medium">No courses found</p>
              <p className="text-sm">Try a different subject filter</p>
            </div>
          ) : (
            coursesData?.courses.map(course => (
              <CourseCard
                key={course.id}
                course={course}
                votes={votes}
                onVote={handleVote}
              />
            ))
          )}
        </div>

        {/* Load more */}
        {coursesData && coursesData.courses.length >= 12 && (
          <div className="mt-6 text-center">
            <Link href="/courses">
              <Button variant="outline" className="rounded-full px-6">
                View All Courses <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
