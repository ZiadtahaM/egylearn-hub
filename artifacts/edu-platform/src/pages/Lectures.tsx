import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useListLectures } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { useAuth } from "@/lib/auth";
import { Video, Clock, Plus, Users, Play } from "lucide-react";
import { format } from "date-fns";

export default function Lectures() {
  const { user } = useAuth();
  const [status, setStatus] = useState("");

  const { data, isLoading } = useListLectures({
    status: status as any || undefined,
    page: 1,
    limit: 30,
  });

  const statusColor: Record<string, string> = {
    live: "bg-red-500 text-white",
    upcoming: "bg-blue-500 text-white",
    recorded: "bg-green-500 text-white",
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Lectures</h1>
            <p className="text-muted-foreground" dir="rtl">المحاضرات</p>
          </div>
          {(user?.role === "teacher" || user?.role === "admin") && (
            <Link href="/lectures/new">
              <Button size="sm"><Plus className="w-3.5 h-3.5 mr-1.5" /> Schedule Lecture</Button>
            </Link>
          )}
        </div>

        <div className="flex gap-2 mb-6">
          {["", "live", "upcoming", "recorded"].map(s => (
            <Button
              key={s}
              variant={status === s ? "default" : "outline"}
              size="sm"
              onClick={() => setStatus(s)}
              className="capitalize"
            >
              {s === "" ? "All" : s}
              {s === "live" && <span className="ml-1.5 w-2 h-2 bg-red-400 rounded-full animate-pulse inline-block" />}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />)}
          </div>
        ) : data?.lectures.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Video className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No lectures found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data?.lectures.map(l => (
              <Link key={l.id} href={`/lectures/${l.id}`}>
                <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 border-border group h-full">
                  <div className="h-36 bg-gradient-to-br from-primary/15 to-primary/5 relative flex items-center justify-center overflow-hidden">
                    {l.status === "live" ? (
                      <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center">
                        <Play className="w-8 h-8 text-red-500 fill-red-500" />
                      </div>
                    ) : (
                      <Video className="w-12 h-12 text-primary/30" />
                    )}
                    <Badge className={`absolute top-3 left-3 text-xs ${statusColor[l.status] ?? ""}`}>
                      {l.status}
                      {l.status === "live" && <span className="ml-1 w-1.5 h-1.5 bg-white rounded-full animate-pulse inline-block" />}
                    </Badge>
                    {l.viewerCount > 0 && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
                        <Users className="w-3 h-3" /> {l.viewerCount}
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-1">{l.title}</h3>
                    {l.courseName && <p className="text-xs text-muted-foreground mb-2">{l.courseName}</p>}
                    {l.scheduledAt && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {format(new Date(l.scheduledAt), "MMM d, yyyy · h:mm a")}
                      </div>
                    )}
                    {l.duration && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Clock className="w-3 h-3" /> {l.duration} min
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
