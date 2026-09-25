import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  BookOpen, LayoutDashboard, Video, ClipboardList, MessageSquare,
  TrendingUp, User, Shield, LogOut, Search, Bell, Moon, Sun,
  Menu, X, Home, Compass, Flame, Sparkles, ChevronRight, Hash,
  GraduationCap, Users, Plus
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

const SUBJECTS = [
  { label: "Math", labelAr: "رياضيات", color: "bg-blue-500" },
  { label: "Physics", labelAr: "فيزياء", color: "bg-purple-500" },
  { label: "Chemistry", labelAr: "كيمياء", color: "bg-green-500" },
  { label: "Biology", labelAr: "أحياء", color: "bg-teal-500" },
  { label: "Arabic", labelAr: "عربي", color: "bg-orange-500" },
  { label: "English", labelAr: "إنجليزي", color: "bg-red-500" },
  { label: "History", labelAr: "تاريخ", color: "bg-amber-500" },
  { label: "CS", labelAr: "حاسوب", color: "bg-indigo-500" },
];

const NAV_ITEMS = [
  { href: "/", label: "Home", labelAr: "الرئيسية", icon: Home },
  { href: "/courses", label: "Explore", labelAr: "اكتشف", icon: Compass },
  { href: "/dashboard", label: "Dashboard", labelAr: "لوحتي", icon: LayoutDashboard, auth: true },
  { href: "/lectures", label: "Lectures", labelAr: "المحاضرات", icon: Video },
  { href: "/assignments", label: "Assignments", labelAr: "الواجبات", icon: ClipboardList, auth: true },
  { href: "/messages", label: "Community", labelAr: "المجتمع", icon: MessageSquare, auth: true },
  { href: "/progress", label: "Progress", labelAr: "تقدمي", icon: TrendingUp, auth: true },
];

function useDarkMode() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setDark(next);
  };
  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "dark") { document.documentElement.classList.add("dark"); setDark(true); }
  }, []);
  return { dark, toggle };
}

export default function Layout({ children, rightPanel }: {
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
}) {
  const { isAuthenticated, user, logout } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { dark, toggle } = useDarkMode();

  const visibleNavItems = NAV_ITEMS.filter(item => !item.auth || isAuthenticated);

  const initials = user?.name
    ? user.name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ─── TOP BAR ─────────────────────────────────────────────── */}
      <header className="fixed top-0 inset-x-0 z-50 h-14 bg-card border-b border-card-border flex items-center gap-3 px-4 shadow-xs">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 mr-1">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
            <GraduationCap className="w-4.5 h-4.5 text-primary-foreground" />
          </div>
          <div className="hidden sm:block">
            <span className="font-extrabold text-foreground text-base tracking-tight">EduMisr</span>
            <span className="block text-[10px] font-medium text-muted-foreground leading-none" dir="rtl">منصة التعلّم</span>
          </div>
        </Link>

        {/* Search bar (Facebook/Reddit style) */}
        <div className="flex-1 max-w-md mx-auto hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search courses, teachers, topics..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9 bg-muted/60 border-0 focus-visible:ring-1 text-sm rounded-full"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* Dark mode toggle */}
          <Button variant="ghost" size="icon" onClick={toggle} className="w-9 h-9 rounded-full text-muted-foreground hover:text-foreground">
            {dark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </Button>

          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <Button variant="ghost" size="icon" className="w-9 h-9 rounded-full text-muted-foreground hover:text-foreground relative">
                <Bell className="w-4.5 h-4.5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-card" />
              </Button>

              {/* User dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="w-9 h-9 rounded-full p-0">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="font-semibold text-sm text-foreground">{user?.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <Link href="/profile">
                    <DropdownMenuItem className="cursor-pointer">
                      <User className="w-4 h-4 mr-2" /> Profile
                    </DropdownMenuItem>
                  </Link>
                  {user?.role === "admin" && (
                    <Link href="/admin">
                      <DropdownMenuItem className="cursor-pointer">
                        <Shield className="w-4 h-4 mr-2" /> Admin Panel
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer text-destructive" onClick={logout}>
                    <LogOut className="w-4 h-4 mr-2" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="outline" size="sm" className="h-8 px-4 text-xs rounded-full">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="h-8 px-4 text-xs rounded-full">Join Free</Button>
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <Button
            variant="ghost" size="icon"
            className="w-9 h-9 rounded-full md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </Button>
        </div>
      </header>

      {/* ─── BODY (sidebar + content + right panel) ──────────────── */}
      <div className="flex flex-1 pt-14">
        {/* Left Sidebar */}
        <aside className={cn(
          "fixed left-0 top-14 bottom-0 z-40 w-60 bg-sidebar border-r border-sidebar-border",
          "flex-col overflow-y-auto transition-transform duration-300 ease-out",
          "hidden md:flex",
          mobileOpen && "flex"
        )}>
          <nav className="flex-1 p-3 space-y-0.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-3 pt-2 pb-1.5">Navigate</p>
            {visibleNavItems.map(({ href, label, labelAr, icon: Icon }) => {
              const active = location === href || (href !== "/" && location.startsWith(href + "/"));
              return (
                <Link key={href} href={href} onClick={() => setMobileOpen(false)}>
                  <div className={cn("nav-item", active && "active")}>
                    <Icon className="w-4 h-4 shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="truncate leading-none">{label}</span>
                      <span className="text-[10px] mt-0.5 opacity-60 font-normal" dir="rtl">{labelAr}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
            {user?.role === "teacher" && (
              <>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-3 pt-4 pb-1.5">Teach</p>
                <Link href="/courses/new" onClick={() => setMobileOpen(false)}>
                  <div className="nav-item">
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>New Course</span>
                  </div>
                </Link>
                <Link href="/lectures/new" onClick={() => setMobileOpen(false)}>
                  <div className="nav-item">
                    <Video className="w-4 h-4 shrink-0" />
                    <span>New Lecture</span>
                  </div>
                </Link>
              </>
            )}
          </nav>

          {/* Subject communities (like Reddit subreddits) */}
          <div className="p-3 border-t border-sidebar-border">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-3 pb-2">Communities</p>
            <div className="space-y-0.5">
              {SUBJECTS.map(({ label, labelAr, color }) => (
                <Link key={label} href={`/courses?subject=${label}`}>
                  <div className="nav-item py-1.5 text-xs">
                    <div className={cn("w-5 h-5 rounded-md flex items-center justify-center text-white text-[9px] font-black shrink-0", color)}>
                      {label[0]}
                    </div>
                    <span className="font-medium">{label}</span>
                    <span className="text-muted-foreground text-[10px] ml-auto hidden lg:block" dir="rtl">{labelAr}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Main + Right Panel */}
        <div className="flex flex-1 md:pl-60 min-w-0 gap-0">
          {/* Main content */}
          <main className="flex-1 min-w-0 page-enter">
            {children}
          </main>
          {/* Right panel */}
          {rightPanel && (
            <aside className="hidden xl:block w-72 shrink-0 px-4 pt-6 pb-24 space-y-4 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
              {rightPanel}
            </aside>
          )}
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile bottom nav (Instagram-style) */}
      <nav className="fixed bottom-0 inset-x-0 z-40 h-14 bg-card border-t border-card-border flex items-center justify-around md:hidden px-2">
        {[
          { href: "/", icon: Home },
          { href: "/courses", icon: Compass },
          { href: "/messages", icon: MessageSquare },
          { href: "/dashboard", icon: LayoutDashboard },
          { href: "/profile", icon: User },
        ].map(({ href, icon: Icon }) => {
          const active = location === href;
          return (
            <Link key={href} href={href}>
              <div className={cn(
                "flex flex-col items-center justify-center w-10 h-10 rounded-xl transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}>
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
