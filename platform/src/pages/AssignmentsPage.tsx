import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, Clock } from 'lucide-react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { client } from '@/lib/amplify-client';
import type { Assignment, Submission } from '@/types';

function daysUntil(dateStr: string) {
  const due = new Date(dateStr);
  const now = new Date();
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function statusConfig(sub: Submission | undefined, days: number) {
  if (sub?.status === 'graded') return { label: 'Graded', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  if (sub?.status === 'submitted') return { label: 'Submitted', className: 'bg-primary/8 text-primary border-primary/20' };
  if (sub?.status === 'draft') return { label: 'In Progress', className: 'bg-amber-50 text-amber-700 border-amber-200' };
  if (days < 0) return { label: 'Overdue', className: 'bg-red-50 text-red-600 border-red-200' };
  if (days <= 3) return { label: 'Due soon', className: 'bg-amber-50 text-amber-700 border-amber-200' };
  return { label: 'Open', className: 'bg-muted text-muted-foreground border-border' };
}

export function AssignmentsPage() {
  const { user } = useAuthenticator((ctx) => [ctx.user]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [aRes, sRes] = await Promise.all([
          client.models.Assignment.list(),
          client.models.Submission.list(),
        ]);
        setAssignments(
          (aRes.data ?? []).map((a) => ({
            ...a,
            questions: typeof a.questions === 'string' ? JSON.parse(a.questions) : (a.questions as Assignment['questions']) ?? [],
          })),
        );
        const myId = user.userId;
        const myEmail = user.signInDetails?.loginId ?? '';
        setSubmissions(
          (sRes.data ?? [])
            .filter((s) => s.studentId === myId || s.studentId === myEmail)
            .map((s) => ({
              ...s,
              answers: typeof s.answers === 'string' ? JSON.parse(s.answers) : (s.answers as Submission['answers']) ?? {},
              status: (s.status as Submission['status']) ?? 'draft',
            })),
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const sorted = [...assignments].sort((a, b) => a.weekNumber - b.weekNumber);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Assignments</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {sorted.length} assignment{sorted.length !== 1 ? 's' : ''} total
        </p>
      </div>

      {sorted.length === 0 ? (
        <Card className="shadow-sm border-border/60">
          <CardContent className="py-16 text-center">
            <div className="w-14 h-14 bg-primary/8 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-7 h-7 text-primary/60" />
            </div>
            <p className="text-foreground font-medium">No assignments yet</p>
            <p className="text-muted-foreground text-sm mt-1">Check back soon!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sorted.map((a) => {
            const sub = submissions.find((s) => s.assignmentId === a.id);
            const days = daysUntil(a.dueDate);
            const { label, className } = statusConfig(sub, days);

            return (
              <Link key={a.id} to={`/assignments/${a.id}`}>
                <Card className="shadow-sm border-border/60 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer">
                  <CardContent className="py-4 px-5">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-primary">W{a.weekNumber}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-foreground truncate">{a.title}</p>
                          <span className={cn('text-[11px] font-medium px-2 py-0.5 rounded-full border shrink-0', className)}>
                            {label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            Due {formatDate(a.dueDate)}
                          </span>
                          <span>{a.totalPoints} pts</span>
                          {sub?.status === 'graded' && sub.score != null && (
                            <span className="text-emerald-600 font-semibold">
                              {sub.score}/{a.totalPoints}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
