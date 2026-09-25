import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetDashboardStats, useListUsers } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Users, BookOpen, Video, TrendingUp, Search, Shield } from "lucide-react";

export default function Admin() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const { data: stats } = useGetDashboardStats();
  const { data: usersData, isLoading } = useListUsers({ search: search || undefined, role: role as any || undefined, page: 1, limit: 20 });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-destructive/10 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
            <p className="text-muted-foreground text-sm">لوحة الإدارة</p>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: "Students", value: stats.totalStudents, icon: Users, color: "text-blue-500" },
              { label: "Teachers", value: stats.totalTeachers, icon: Users, color: "text-green-500" },
              { label: "Courses", value: stats.totalCourses, icon: BookOpen, color: "text-primary" },
              { label: "Lectures", value: stats.totalLectures, icon: Video, color: "text-purple-500" },
              { label: "Live Now", value: stats.activeLiveLectures, icon: TrendingUp, color: "text-red-500" },
              { label: "Enrollments", value: stats.totalEnrollments, icon: TrendingUp, color: "text-amber-500" },
            ].map(({ label, value, icon: Icon, color }) => (
              <Card key={label} className="border-border">
                <CardContent className="p-4 text-center">
                  <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
                  <div className="text-2xl font-extrabold text-foreground">{value}</div>
                  <div className="text-xs text-muted-foreground">{label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* User Management */}
        <Card className="border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">User Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3 mb-5">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9" />
              </div>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="w-36 h-9"><SelectValue placeholder="All Roles" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Roles</SelectItem>
                  <SelectItem value="student">Students</SelectItem>
                  <SelectItem value="teacher">Teachers</SelectItem>
                  <SelectItem value="parent">Parents</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-muted animate-pulse rounded-lg" />)}
              </div>
            ) : (
              <div className="space-y-2">
                {usersData?.users.map(user => (
                  <div key={user.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-primary">{user.name?.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {user.gradeLevel && <span className="text-xs text-muted-foreground">{user.gradeLevel}</span>}
                      {user.subject && <span className="text-xs text-muted-foreground">{user.subject}</span>}
                      <Badge variant={user.role === "admin" ? "destructive" : user.role === "teacher" ? "default" : "secondary"} className="text-xs capitalize">
                        {user.role}
                      </Badge>
                      <div className={`w-2 h-2 rounded-full ${user.isActive ? "bg-green-500" : "bg-muted-foreground/30"}`} />
                    </div>
                  </div>
                ))}
                {usersData?.users.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    No users found
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
