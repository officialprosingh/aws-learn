import { useEffect, useState } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { BarChart2, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { client } from '@/lib/amplify-client';
import type { Assignment, Submission } from '@/types';

function statusPill(status: Submission['status']) {
  if (status === 'graded')
    return <span className="text-[11px] font-medium px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">Graded</span>;
  if (status === 'submitted')
    return <span className="text-[11px] font-medium px-2 py-0.5 rounded-full border bg-primary/8 text-primary border-primary/20">Pending</span>;
  return <span className="text-[11px] font-medium px-2 py-0.5 rounded-full border bg-muted text-muted-foreground border-border">Draft</span>;
}

export function ScoresPage() {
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
  const gradedSubs = submissions.filter((s) => s.status === 'graded' && s.score != null);

  const totalEarned = gradedSubs.reduce((sum, s) => sum + (s.score ?? 0), 0);
  const totalPossible = gradedSubs.reduce((sum, s) => {
    const a = assignments.find((a) => a.id === s.assignmentId);
    return sum + (a?.totalPoints ?? 0);
  }, 0);
  const overallPct = totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : null;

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
        <h1 className="text-2xl font-bold text-foreground">My Scores</h1>
        <p className="text-muted-foreground text-sm mt-1">Your graded assignment results</p>
      </div>

      {overallPct !== null && (
        <Card className="shadow-sm border-border/60 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-primary to-violet-500" />
          <CardHeader className="pb-2 pt-5">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-primary" />
              Overall Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className={cn(
                'text-5xl font-bold',
                overallPct >= 80 ? 'text-emerald-600' : overallPct >= 60 ? 'text-amber-600' : 'text-red-600',
              )}>
                {overallPct}%
              </span>
              <span className="text-muted-foreground text-sm">average score</span>
            </div>
            <Progress value={overallPct} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {totalEarned} / {totalPossible} points across{' '}
              <span className="font-medium">{gradedSubs.length}</span> graded assignment{gradedSubs.length !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-sm border-border/60">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide pl-6">Week</TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">Assignment</TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">Status</TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide text-right">Score</TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide text-right pr-6">%</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((a) => {
                const sub = submissions.find((s) => s.assignmentId === a.id);
                const pct =
                  sub?.status === 'graded' && sub.score != null
                    ? Math.round((sub.score / a.totalPoints) * 100)
                    : null;
                return (
                  <TableRow key={a.id} className="border-border/60">
                    <TableCell className="pl-6">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <span className="text-[11px] font-bold text-primary">W{a.weekNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-foreground">{a.title}</TableCell>
                    <TableCell>{statusPill(sub?.status ?? 'draft')}</TableCell>
                    <TableCell className="text-right text-sm text-foreground font-medium">
                      {sub?.status === 'graded' && sub.score != null
                        ? `${sub.score}/${a.totalPoints}`
                        : <span className="text-muted-foreground/40">—</span>}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {pct !== null ? (
                        <span className={cn(
                          'font-bold text-sm',
                          pct >= 80 ? 'text-emerald-600' : pct >= 60 ? 'text-amber-600' : 'text-red-600',
                        )}>
                          {pct}%
                        </span>
                      ) : (
                        <span className="text-muted-foreground/40 text-sm">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {sorted.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground text-sm">
                    No assignments yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Feedback section */}
      {gradedSubs.some((s) => s.feedback) && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            Instructor Feedback
          </h2>
          {gradedSubs
            .filter((s) => s.feedback)
            .map((s) => {
              const a = assignments.find((a) => a.id === s.assignmentId);
              return (
                <Card key={s.id} className="shadow-sm border-border/60">
                  <CardContent className="py-4 px-5">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-primary/10 rounded-md flex items-center justify-center">
                        <span className="text-[10px] font-bold text-primary">W{a?.weekNumber}</span>
                      </div>
                      <p className="text-xs font-medium text-muted-foreground">{a?.title}</p>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{s.feedback}</p>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      )}
    </div>
  );
}
