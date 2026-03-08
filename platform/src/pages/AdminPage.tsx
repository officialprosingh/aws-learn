import { useEffect, useRef, useState } from 'react';
import { Lock, LogOut, ChevronRight, ArrowLeft, Loader2, CheckCircle2, X, ImageIcon } from 'lucide-react';
import { getUrl } from 'aws-amplify/storage';
import { toast } from 'sonner';
import { client } from '@/lib/amplify-client';
import { cn } from '@/lib/utils';
import type { Assignment, Submission, AnswerMap, Question } from '@/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface CognitoUser {
  sub: string;
  email: string;
  name: string; // given_name or derived from email
}

// ---------------------------------------------------------------------------
// Password gate
// ---------------------------------------------------------------------------
function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  function attempt(e: React.FormEvent) {
    e.preventDefault();
    if (password === 'admin') {
      sessionStorage.setItem('adminUnlocked', 'true');
      onUnlock();
    } else {
      setError(true);
      setPassword('');
      setTimeout(() => setError(false), 1500);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors',
            error ? 'bg-red-100' : 'bg-primary/10',
          )}>
            <Lock className={cn('w-7 h-7 transition-colors', error ? 'text-red-500' : 'text-primary')} />
          </div>
          <h1 className="text-xl font-bold text-foreground">Instructor Access</h1>
          <p className="text-sm text-muted-foreground mt-1">Enter your admin password to continue</p>
        </div>

        <form onSubmit={attempt} className="space-y-4">
          <input
            ref={inputRef}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className={cn(
              'w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all',
              error
                ? 'border-red-300 bg-red-50 focus:border-red-400'
                : 'border-border bg-card focus:border-primary focus:ring-2 focus:ring-primary/20',
            )}
          />
          {error && (
            <p className="text-xs text-red-500 text-center">Incorrect password. Try again.</p>
          )}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Unlock
          </button>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Screenshot with signed URL
// ---------------------------------------------------------------------------
function ScreenshotView({ s3Key }: { s3Key: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    getUrl({ path: s3Key })
      .then((res) => { if (!cancelled) { setUrl(res.url.toString()); setLoading(false); } })
      .catch(() => { if (!cancelled) { setError(true); setLoading(false); } });
    return () => { cancelled = true; };
  }, [s3Key]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        Loading screenshot…
      </div>
    );
  }

  if (error || !url) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-muted/40 text-xs text-muted-foreground">
        <ImageIcon className="w-4 h-4" />
        Could not load screenshot
      </div>
    );
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="block group">
      <img
        src={url}
        alt="Screenshot"
        className="rounded-lg border border-border max-h-80 w-auto object-contain shadow-sm group-hover:shadow-md transition-shadow cursor-zoom-in"
        onError={() => setError(true)}
      />
      <p className="text-xs text-muted-foreground mt-1.5">Click to open full size</p>
    </a>
  );
}

// ---------------------------------------------------------------------------
// Answer display (read-only)
// ---------------------------------------------------------------------------
function AnswerView({ question, answer }: { question: Question; answer: string | boolean | undefined }) {
  if (question.type === 'section' || question.type === 'resources') return null;

  const isEmpty = answer === undefined || answer === null || answer === '' || answer === false;

  let displayValue: React.ReactNode;
  if (question.type === 'yesno') {
    displayValue = isEmpty
      ? <span className="text-muted-foreground/50 italic">No answer</span>
      : <span className="font-medium">{String(answer)}</span>;
  } else if (question.type === 'text') {
    displayValue = isEmpty
      ? <span className="text-muted-foreground/50 italic">No answer</span>
      : <span className="whitespace-pre-line leading-relaxed">{String(answer)}</span>;
  } else if (question.type === 'checkbox') {
    displayValue = answer === true || answer === 'true'
      ? <span className="flex items-center gap-1.5 text-emerald-600 font-medium"><CheckCircle2 className="w-4 h-4" /> Yes, done</span>
      : <span className="flex items-center gap-1.5 text-muted-foreground"><X className="w-4 h-4" /> Not checked</span>;
  } else if (question.type === 'screenshot') {
    const key = typeof answer === 'string' ? answer : '';
    displayValue = key
      ? <ScreenshotView s3Key={key} />
      : <span className="text-muted-foreground/50 italic">No screenshot uploaded</span>;
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{question.label}</p>
      <div className="text-sm text-foreground">{displayValue}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Submission detail + grading form
// ---------------------------------------------------------------------------
function SubmissionDetail({
  assignment,
  submission,
  studentName,
  onBack,
  onSaved,
}: {
  assignment: Assignment;
  submission: Submission | null;
  studentName: string;
  onBack: () => void;
  onSaved: (updated: Submission) => void;
}) {
  const [score, setScore] = useState(submission?.score?.toString() ?? '');
  const [feedback, setFeedback] = useState(submission?.feedback ?? '');
  const [saving, setSaving] = useState(false);

  const answers: AnswerMap = submission?.answers ?? {};

  async function saveGrade() {
    if (!submission) return;
    const scoreNum = parseInt(score, 10);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > assignment.totalPoints) {
      toast.error(`Score must be between 0 and ${assignment.totalPoints}`);
      return;
    }
    setSaving(true);
    try {
      const res = await client.models.Submission.update({
        id: submission.id,
        score: scoreNum,
        feedback: feedback.trim(),
        status: 'graded',
      });
      if (res.errors?.length) throw new Error(res.errors[0].message);
      toast.success('Grade saved');
      onSaved({ ...submission, score: scoreNum, feedback: feedback.trim(), status: 'graded' });
    } catch (err) {
      console.error(err);
      toast.error('Failed to save grade');
    } finally {
      setSaving(false);
    }
  }

  // Filter questions to only real answerable ones
  const answerableQuestions = assignment.questions.filter(
    (q) => q.type !== 'section' && q.type !== 'resources',
  );

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground mb-1">
            {studentName} · Week {assignment.weekNumber}
          </p>
          <h2 className="text-xl font-bold text-foreground">{assignment.title}</h2>
        </div>
        <div className="text-right text-sm text-muted-foreground shrink-0">
          <p className="font-medium">{assignment.totalPoints} pts</p>
          <p className="text-xs">Due {new Date(assignment.dueDate).toLocaleDateString()}</p>
        </div>
      </div>

      {!submission ? (
        <div className="rounded-xl border border-border bg-muted/40 py-12 text-center text-sm text-muted-foreground">
          No submission yet for this assignment.
        </div>
      ) : (
        <>
          {/* Answers */}
          <div className="rounded-xl border border-border bg-card divide-y divide-border/60">
            {answerableQuestions.map((q, i) => (
              <div key={q.id} className="px-5 py-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {q.type === 'screenshot' ? 'Screenshot' : q.type === 'yesno' ? 'Yes / No' : q.type === 'checkbox' ? 'Checkbox' : 'Text'}
                  </p>
                </div>
                <AnswerView question={q} answer={answers[q.id]} />
              </div>
            ))}
            {answerableQuestions.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-muted-foreground">No answerable questions</div>
            )}
          </div>

          {/* Grading panel */}
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Grade this submission</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Score (out of {assignment.totalPoints})
                </label>
                <input
                  type="number"
                  min={0}
                  max={assignment.totalPoints}
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  placeholder="e.g. 95"
                  className="w-full px-3 py-2 rounded-lg border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>

              <div className="col-span-2 space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Feedback
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={3}
                  placeholder="Great work! Here's what you did well..."
                  className="w-full px-3 py-2 rounded-lg border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                />
              </div>
            </div>

            <button
              onClick={saveGrade}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-60 transition-colors"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Grade
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Student submission list
// ---------------------------------------------------------------------------
function StudentPane({
  student,
  assignments,
  submissions,
  onSelect,
}: {
  student: CognitoUser;
  assignments: Assignment[];
  submissions: Submission[];
  onSelect: (assignment: Assignment, submission: Submission | null) => void;
}) {
  const sorted = [...assignments].sort((a, b) => a.weekNumber - b.weekNumber);
  const mySubs = submissions.filter((s) => s.studentId === student.sub);

  function statusConfig(sub: Submission | undefined) {
    if (sub?.status === 'graded') return { label: 'Graded', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (sub?.status === 'submitted') return { label: 'Submitted', className: 'bg-primary/8 text-primary border-primary/20' };
    if (sub?.status === 'draft') return { label: 'Draft', className: 'bg-amber-50 text-amber-700 border-amber-200' };
    return { label: 'No submission', className: 'bg-muted text-muted-foreground border-border' };
  }

  return (
    <div className="divide-y divide-border">
      {sorted.map((a) => {
        const sub = mySubs.find((s) => s.assignmentId === a.id);
        const { label, className } = statusConfig(sub);
        return (
          <button
            key={a.id}
            onClick={() => onSelect(a, sub ?? null)}
            className="w-full flex items-center gap-4 px-5 py-4 hover:bg-muted/50 transition-colors text-left"
          >
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-primary">W{a.weekNumber}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">{a.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {a.totalPoints} pts · Due {new Date(a.dueDate).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {sub?.status === 'graded' && sub.score != null && (
                <span className="text-xs font-semibold text-foreground">{sub.score}/{a.totalPoints}</span>
              )}
              <span className={cn('text-[11px] font-medium px-2 py-0.5 rounded-full border', className)}>{label}</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground/40" />
            </div>
          </button>
        );
      })}
      {sorted.length === 0 && (
        <div className="py-12 text-center text-sm text-muted-foreground">No assignments yet</div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main admin dashboard
// ---------------------------------------------------------------------------
function GradingDashboard() {
  const [students, setStudents] = useState<CognitoUser[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStudentSub, setActiveStudentSub] = useState<string>('');
  const [selected, setSelected] = useState<{ assignment: Assignment; submission: Submission | null } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        // Paginate through all submissions — Amplify returns pages via nextToken.
        // A single list() call may only return a subset even with a high limit.
        async function fetchAllSubmissions() {
          const all: Submission[] = [];
          let nextToken: string | undefined = undefined;
          do {
            const res: { data: unknown[]; nextToken?: string | null } =
              await client.models.Submission.list({ limit: 100, nextToken });
            const page: Submission[] = (res.data ?? []).map((s) => {
              const sub = s as Submission;
              return {
                ...sub,
                answers: typeof sub.answers === 'string' ? JSON.parse(sub.answers) : (sub.answers as Submission['answers']) ?? {},
                status: (sub.status as Submission['status']) ?? 'draft',
              };
            });
            all.push(...page);
            nextToken = res.nextToken ?? undefined;
          } while (nextToken);
          return all;
        }

        const [aRes, allSubmissions] = await Promise.all([
          client.models.Assignment.list(),
          fetchAllSubmissions(),
        ]);

        const parsedAssignments: Assignment[] = (aRes.data ?? []).map((a) => ({
          ...a,
          questions: typeof a.questions === 'string' ? JSON.parse(a.questions) : (a.questions as Assignment['questions']) ?? [],
        }));

        const parsedSubmissions = allSubmissions;

        setAssignments(parsedAssignments);
        setSubmissions(parsedSubmissions);

        // Build unique student list from submissions
        const subMap = new Map<string, CognitoUser>();
        for (const s of parsedSubmissions) {
          if (s.studentId && !subMap.has(s.studentId)) {
            subMap.set(s.studentId, {
              sub: s.studentId,
              email: s.studentId, // placeholder until we resolve names
              name: `Student (${s.studentId.slice(0, 8)}…)`,
            });
          }
        }

        // Enrich with email/name from the 'owner' field on submissions
        // The owner field in Amplify Gen 2 is formatted as "sub::username"
        // where username is typically the Cognito username (which is the sub itself)
        // So we use studentId as the identifier and try to derive email from owner field
        for (const s of parsedSubmissions) {
          if (s.studentId && subMap.has(s.studentId)) {
            const ownerField = (s as unknown as Record<string, unknown>).owner as string | undefined;
            if (ownerField) {
              // owner format: "sub::username" or just "username"
              // In Cognito email-login pools, username = sub UUID
              // We can derive email from owner if it contains "::"
              const parts = ownerField.split('::');
              const username = parts[parts.length - 1] ?? s.studentId;
              // username is the Cognito username (sub in this pool)
              const existing = subMap.get(s.studentId)!;
              if (existing.name.startsWith('Student (')) {
                subMap.set(s.studentId, { ...existing, name: `Student (${username.slice(0, 8)}…)` });
              }
            }
          }
        }

        // If no submissions yet, fall back to an empty list with a note
        const studentList = [...subMap.values()];
        setStudents(studentList);
        if (studentList.length > 0) setActiveStudentSub(studentList[0].sub);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function handleSaved(updated: Submission) {
    setSubmissions((prev) => prev.map((s) => s.id === updated.id ? updated : s));
    if (selected) setSelected({ ...selected, submission: updated });
  }

  function lock() {
    sessionStorage.removeItem('adminUnlocked');
    window.location.reload();
  }

  const activeStudent = students.find((s) => s.sub === activeStudentSub);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="h-14 bg-card border-b border-border flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center">
            <Lock className="w-3.5 h-3.5 text-primary" />
          </div>
          <h1 className="text-sm font-bold text-foreground">Grading Dashboard</h1>
        </div>
        <button
          onClick={lock}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Lock
        </button>
      </header>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
          </div>
        ) : selected ? (
          <SubmissionDetail
            assignment={selected.assignment}
            submission={selected.submission}
            studentName={activeStudent?.name ?? 'Student'}
            onBack={() => setSelected(null)}
            onSaved={handleSaved}
          />
        ) : (
          <>
            {/* Student tabs */}
            {students.length === 0 ? (
              <div className="rounded-xl border border-border bg-card py-16 text-center text-sm text-muted-foreground">
                No student submissions yet. Students will appear here once they submit.
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  {students.map((s) => (
                    <button
                      key={s.sub}
                      onClick={() => { setActiveStudentSub(s.sub); setSelected(null); }}
                      className={cn(
                        'px-4 py-2 rounded-xl text-sm font-semibold transition-all border',
                        s.sub === activeStudentSub
                          ? 'bg-primary text-white border-primary shadow-sm'
                          : 'bg-card text-muted-foreground border-border hover:border-primary/30 hover:text-foreground',
                      )}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>

                {activeStudent && (
                  <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <div className="px-5 py-3 border-b border-border bg-muted/30">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        Assignments — {activeStudent.name}
                      </p>
                    </div>
                    <StudentPane
                      student={activeStudent}
                      assignments={assignments}
                      submissions={submissions}
                      onSelect={(assignment, submission) => setSelected({ assignment, submission })}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Root export — handles password gate
// ---------------------------------------------------------------------------
export function AdminPage() {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('adminUnlocked') === 'true');

  if (!unlocked) return <PasswordGate onUnlock={() => setUnlocked(true)} />;
  return <GradingDashboard />;
}
