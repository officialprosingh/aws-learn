import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { fetchUserAttributes } from 'aws-amplify/auth';
import { Calendar, Clock, CheckCircle2, AlertCircle, TrendingUp, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { client } from '@/lib/amplify-client';
import type { Assignment, Submission } from '@/types';

function daysUntil(dateStr: string) {
  const due = new Date(dateStr);
  const now = new Date();
  const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DashboardPage() {
  const { user } = useAuthenticator((ctx) => [ctx.user]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('Student');

  useEffect(() => {
    fetchUserAttributes().then((attrs) => {
      const n = attrs.given_name ?? attrs.email?.split('@')[0] ?? 'Student';
      setName(n);
    }).catch(() => {});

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
        // Filter to only this user's submissions — list() now returns all (admin auth change).
        // studentId may be stored as UUID sub (new) or email (seeded legacy records).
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

  const sortedAssignments = [...assignments].sort((a, b) => a.weekNumber - b.weekNumber);
  const currentAssignment = sortedAssignments.find((a) => {
    const days = daysUntil(a.dueDate);
    const sub = submissions.find((s) => s.assignmentId === a.id);
    return days >= 0 && (!sub || sub.status === 'draft');
  }) ?? sortedAssignments[sortedAssignments.length - 1];

  const submittedCount = submissions.filter((s) => s.status !== 'draft').length;
  const gradedSubmissions = submissions.filter((s) => s.status === 'graded' && s.score != null);
  const avgScore =
    gradedSubmissions.length > 0
      ? Math.round(
          gradedSubmissions.reduce((sum, s) => {
            const a = assignments.find((a) => a.id === s.assignmentId);
            return sum + ((s.score ?? 0) / (a?.totalPoints ?? 1)) * 100;
          }, 0) / gradedSubmissions.length,
        )
      : null;

  const dueInDays = currentAssignment ? daysUntil(currentAssignment.dueDate) : null;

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
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {name}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Here's your learning progress</p>
      </div>

      {/* Deadline reminder banner */}
      {currentAssignment && dueInDays !== null && dueInDays <= 3 && dueInDays >= 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
          <div className="flex-1 text-sm">
            <span className="font-semibold text-amber-800">
              {currentAssignment.title}
            </span>{' '}
            <span className="text-amber-700">
              is due {dueInDays === 0 ? 'today' : `in ${dueInDays} day${dueInDays === 1 ? '' : 's'}`}
            </span>
          </div>
          <Button asChild size="sm" className="bg-amber-500 hover:bg-amber-600 text-white h-8 shadow-none">
            <Link to={`/assignments/${currentAssignment.id}`}>Start now</Link>
          </Button>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="shadow-sm border-border/60 overflow-hidden">
          <div className="h-1 bg-primary/80" />
          <CardContent className="pt-4 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-4.5 h-4.5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Submitted</p>
                <p className="text-2xl font-bold text-foreground">
                  {submittedCount}<span className="text-base font-medium text-muted-foreground">/{assignments.length}</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/60 overflow-hidden">
          <div className="h-1 bg-emerald-500/80" />
          <CardContent className="pt-4 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4.5 h-4.5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Avg Score</p>
                <p className="text-2xl font-bold text-foreground">
                  {avgScore !== null ? `${avgScore}%` : '—'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/60 overflow-hidden">
          <div className="h-1 bg-violet-500/80" />
          <CardContent className="pt-4 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-violet-50 rounded-lg flex items-center justify-center">
                <Calendar className="w-4.5 h-4.5 text-violet-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Current Week</p>
                <p className="text-2xl font-bold text-foreground">
                  {currentAssignment ? `W${currentAssignment.weekNumber}` : '—'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current assignment */}
      {currentAssignment && (
        <Card className="shadow-sm border-border/60">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Current Assignment</CardTitle>
              <Badge className="text-xs bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
                Week {currentAssignment.weekNumber}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-semibold text-foreground">{currentAssignment.title}</p>
              {currentAssignment.description && (
                <p className="text-sm text-muted-foreground mt-1">{currentAssignment.description}</p>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Due {formatDate(currentAssignment.dueDate)}
              </span>
              <span>{currentAssignment.totalPoints} pts</span>
            </div>

            {assignments.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Overall progress</span>
                  <span className="font-medium">{submittedCount}/{assignments.length} completed</span>
                </div>
                <Progress value={(submittedCount / assignments.length) * 100} className="h-1.5" />
              </div>
            )}

            <Button asChild className="w-full gap-2">
              <Link to={`/assignments/${currentAssignment.id}`}>
                Open Assignment
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* All assignments overview */}
      {assignments.length > 0 && (
        <Card className="shadow-sm border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">All Assignments</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/60">
              {sortedAssignments.map((a) => {
                const sub = submissions.find((s) => s.assignmentId === a.id);
                const days = daysUntil(a.dueDate);
                const isDraft = sub?.status === 'draft';
                const statusLabel =
                  sub?.status === 'graded'
                    ? 'Graded'
                    : sub?.status === 'submitted'
                      ? 'Submitted'
                      : isDraft
                        ? 'In Progress'
                        : days < 0
                          ? 'Overdue'
                          : 'Pending';
                const statusClass =
                  sub?.status === 'graded'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : sub?.status === 'submitted'
                      ? 'bg-primary/8 text-primary border-primary/20'
                      : isDraft
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : days < 0
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : 'bg-muted text-muted-foreground border-border';

                return (
                  <Link
                    key={a.id}
                    to={`/assignments/${a.id}`}
                    className="flex items-center justify-between px-6 py-3.5 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 bg-primary/10 rounded-md flex items-center justify-center text-[11px] font-bold text-primary">
                        W{a.weekNumber}
                      </div>
                      <span className="text-sm font-medium text-foreground">{a.title}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {sub?.status === 'graded' && (
                        <span className="text-xs text-muted-foreground font-medium">{sub.score}/{a.totalPoints}</span>
                      )}
                      <span className={cn('text-[11px] font-medium px-2 py-0.5 rounded-full border', statusClass)}>
                        {statusLabel}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
