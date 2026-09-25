import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useListAssignments } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { ClipboardList, Clock, ChevronRight } from "lucide-react";
import { format, isPast } from "date-fns";

export default function Assignments() {
  const { data, isLoading } = useListAssignments({ page: 1, limit: 30 });

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Assignments</h1>
          <p className="text-muted-foreground" dir="rtl">الواجبات الدراسية</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)}
          </div>
        ) : data?.assignments.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <ClipboardList className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No assignments</p>
          </div>
        ) : (
          <div className="space-y-3">
            {data?.assignments.map(a => {
              const overdue = isPast(new Date(a.dueDate));
              return (
                <Link key={a.id} href={`/assignments/${a.id}`}>
                  <Card className="border-border hover:shadow-md transition-all cursor-pointer group">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${overdue ? "bg-destructive/10" : "bg-amber-500/10"}`}>
                          <ClipboardList className={`w-6 h-6 ${overdue ? "text-destructive" : "text-amber-600"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-foreground group-hover:text-primary transition-colors truncate">{a.title}</h3>
                          {a.courseName && <p className="text-sm text-muted-foreground">{a.courseName}</p>}
                          <div className="flex items-center gap-3 mt-1.5">
                            <div className={`flex items-center gap-1 text-xs ${overdue ? "text-destructive" : "text-muted-foreground"}`}>
                              <Clock className="w-3 h-3" />
                              Due {format(new Date(a.dueDate), "MMM d, yyyy")}
                            </div>
                            <span className="text-xs text-muted-foreground">Max: {a.maxScore} pts</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right text-xs text-muted-foreground">
                            <div>{a.submissionCount ?? 0} submitted</div>
                            <div>{a.gradedCount ?? 0} graded</div>
                          </div>
                          {overdue && <Badge variant="destructive" className="text-xs">Overdue</Badge>}
                          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
