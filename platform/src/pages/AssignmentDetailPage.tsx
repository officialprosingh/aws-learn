import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { uploadData, getUrl } from 'aws-amplify/storage';
import { fetchAuthSession } from 'aws-amplify/auth';
import { toast } from 'sonner';
import { ArrowLeft, Upload, CheckCircle2, X, Loader2 } from 'lucide-react';
import { AskClaudeButton } from '@/components/AskClaudeButton';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { client } from '@/lib/amplify-client';
import type { Assignment, Submission, AnswerMap, Question } from '@/types';

function formatRelative(date: Date): string {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 10) return 'just now';
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ago`;
}

function QuestionField({
  question,
  answer,
  onChange,
  disabled,
}: {
  question: Question;
  answer: string | boolean | undefined;
  onChange: (val: string | boolean) => void;
  disabled: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Load signed preview URL whenever a screenshot answer changes
  useEffect(() => {
    if (question.type !== 'screenshot') return;
    const key = typeof answer === 'string' ? answer : '';
    if (!key) { setPreviewUrl(null); return; }
    let cancelled = false;
    getUrl({ path: key })
      .then((res) => { if (!cancelled) setPreviewUrl(res.url.toString()); })
      .catch(() => { if (!cancelled) setPreviewUrl(null); });
    return () => { cancelled = true; };
  }, [answer, question.type]);

  if (question.type === 'yesno') {
    return (
      <RadioGroup
        value={typeof answer === 'string' ? answer : ''}
        onValueChange={onChange}
        disabled={disabled}
        className="flex gap-4"
      >
        {['Yes', 'No'].map((v) => (
          <div key={v} className="flex items-center gap-2">
            <RadioGroupItem value={v} id={`${question.id}-${v}`} />
            <Label htmlFor={`${question.id}-${v}`} className="cursor-pointer font-normal">
              {v}
            </Label>
          </div>
        ))}
      </RadioGroup>
    );
  }

  if (question.type === 'text') {
    return (
      <Textarea
        value={typeof answer === 'string' ? answer : ''}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Type your answer here..."
        className="min-h-[80px] resize-none border-gray-200 focus:border-gray-400 focus:ring-0"
      />
    );
  }

  if (question.type === 'screenshot') {
    const imageKey = typeof answer === 'string' ? answer : '';

    async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploading(true);
      try {
        // Use identityId (Cognito Identity Pool sub) — this is what the S3 bucket
        // policy's ${cognito-identity.amazonaws.com:sub} condition resolves to.
        // user.userId is the User Pool sub and does NOT match the bucket policy.
        const session = await fetchAuthSession();
        const identityId = session.identityId ?? 'unknown';
        const key = `submissions/${identityId}/${question.id}-${Date.now()}-${file.name}`;
        // .result is required — uploadData() returns a Task, not a Promise.
        // Without .result, await resolves immediately and onChange fires before upload completes.
        await uploadData({ path: key, data: file }).result;
        onChange(key);
      } catch (err) {
        console.error('Upload failed', err);
        toast.error('Upload failed. Please try again.');
      } finally {
        setUploading(false);
      }
    }

    return (
      <div className="space-y-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFile}
          disabled={disabled || uploading}
        />
        {imageKey ? (
          <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Screenshot preview"
                className="w-16 h-16 object-cover rounded border border-green-200 shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => window.open(previewUrl, '_blank')}
                onError={() => setPreviewUrl(null)}
                title="Click to view full size"
              />
            ) : (
              <div className="w-16 h-16 bg-green-100 rounded border border-green-200 shrink-0 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-green-800">Screenshot uploaded</p>
              {previewUrl && (
                <p className="text-xs text-green-600 mt-0.5">Click image to view full size</p>
              )}
            </div>
            {!disabled && (
              <button
                onClick={() => onChange('')}
                className="text-green-600 hover:text-red-500 transition-colors shrink-0"
                title="Remove screenshot"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            disabled={disabled || uploading}
            className="flex items-center gap-2 px-4 py-2.5 border border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full justify-center"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {uploading ? 'Uploading...' : 'Upload screenshot'}
          </button>
        )}
      </div>
    );
  }

  if (question.type === 'checkbox') {
    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={answer === true || answer === 'true'}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="rounded"
        />
        <span className="text-sm text-gray-700">Yes, I did this</span>
      </label>
    );
  }

  if (question.type === 'resources') {
    return (
      <div className="grid gap-2">
        {(question.links ?? []).map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors group"
          >
            <div className="w-7 h-7 bg-primary/8 group-hover:bg-primary/15 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors">
              <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{link.title}</p>
              {link.description && (
                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{link.description}</p>
              )}
            </div>
            <svg className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary/60 shrink-0 mt-0.5 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        ))}
      </div>
    );
  }

  return null;
}

export function AssignmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthenticator((ctx) => [ctx.user]);

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [autoSaving, setAutoSaving] = useState(false);
  const [, setTick] = useState(0);
  const [incompleteIds, setIncompleteIds] = useState<Set<string>>(new Set());
  const [showConfirm, setShowConfirm] = useState(false);

  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedAnswers = useRef<AnswerMap>({});
  const submissionRef = useRef<Submission | null>(null);

  useEffect(() => { submissionRef.current = submission; }, [submission]);
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!id) return;
    async function load() {
      try {
        const [aRes, sRes] = await Promise.all([
          client.models.Assignment.get({ id: id! }),
          client.models.Submission.list(),
        ]);
        if (aRes.data) {
          const rawQ = aRes.data.questions;
          const questions: Assignment['questions'] =
            typeof rawQ === 'string' ? JSON.parse(rawQ) : (rawQ as Assignment['questions']) ?? [];
          setAssignment({ ...aRes.data, questions });
        }
        const myId = user?.userId ?? '';
        const myEmail = user?.signInDetails?.loginId ?? '';
        const existing = sRes.data?.find(
          (s) => s.assignmentId === id && (s.studentId === myId || s.studentId === myEmail),
        );
        if (existing) {
          const rawA = existing.answers;
          const parsedAnswers: AnswerMap =
            typeof rawA === 'string' ? JSON.parse(rawA) : (rawA as AnswerMap) ?? {};
          const sub: Submission = {
            ...existing,
            answers: parsedAnswers,
            status: (existing.status as Submission['status']) ?? 'draft',
          };
          setSubmission(sub);
          setAnswers(parsedAnswers);
          savedAnswers.current = parsedAnswers;
          setLastSavedAt(new Date());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  // Auto-save with 3-second debounce
  useEffect(() => {
    if (!isDirty) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => { persistDraft(true); }, 3000);
    return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, isDirty]);

  function handleAnswerChange(qId: string, val: string | boolean) {
    setAnswers((prev) => {
      const next = { ...prev, [qId]: val };
      setIsDirty(JSON.stringify(next) !== JSON.stringify(savedAnswers.current));
      return next;
    });
    // Clear validation highlight once the field has a value
    setIncompleteIds((prev) => {
      if (!prev.has(qId)) return prev;
      const next = new Set(prev);
      next.delete(qId);
      return next;
    });
  }

  function getIncompleteRequired(): Question[] {
    if (!assignment) return [];
    return assignment.questions.filter((q) => {
      if (!q.required) return false;
      if (q.type === 'section' || q.type === 'resources') return false;
      const ans = answers[q.id];
      return ans === undefined || ans === null || ans === '' || ans === false;
    });
  }

  function handleSubmitClick() {
    const incomplete = getIncompleteRequired();
    if (incomplete.length > 0) {
      const ids = new Set(incomplete.map((q) => q.id));
      setIncompleteIds(ids);
      toast.error(
        incomplete.length === 1
          ? 'Please complete 1 required question before submitting.'
          : `Please complete ${incomplete.length} required questions before submitting.`,
      );
      // Scroll to first incomplete question
      setTimeout(() => {
        document.getElementById(`q-${incomplete[0].id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }
    setIncompleteIds(new Set());
    setShowConfirm(true);
  }

  async function persistDraft(isAuto: boolean) {
    if (!assignment) return;
    if (isAuto) setAutoSaving(true);
    else setSaving(true);

    try {
      const studentId = user?.userId ?? '';
      const currentSub = submissionRef.current;
      const currentAnswers = answers;

      if (currentSub) {
        const res = await client.models.Submission.update({
          id: currentSub.id,
          answers: JSON.stringify(currentAnswers),
        });
        if (res.errors?.length) throw new Error(res.errors[0].message);
        if (res.data) {
          setSubmission({
            ...res.data,
            answers: currentAnswers,
            status: (res.data.status as Submission['status']) ?? 'draft',
          });
        }
      } else {
        const res = await client.models.Submission.create({
          assignmentId: assignment.id,
          studentId,
          status: 'draft',
          answers: JSON.stringify(currentAnswers),
        });
        if (res.errors?.length) throw new Error(res.errors[0].message);
        if (res.data) {
          setSubmission({ ...res.data, answers: currentAnswers, status: 'draft' });
        }
      }

      savedAnswers.current = currentAnswers;
      setLastSavedAt(new Date());
      setIsDirty(false);
      if (!isAuto) toast.success('Draft saved');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save draft');
    } finally {
      if (isAuto) setAutoSaving(false);
      else setSaving(false);
    }
  }

  async function submit() {
    if (!assignment) return;
    setSubmitting(true);
    try {
      const studentId = user?.userId ?? '';
      const now = new Date().toISOString();
      if (submission) {
        const res = await client.models.Submission.update({
          id: submission.id,
          answers: JSON.stringify(answers),
          status: 'submitted',
          submittedAt: now,
        });
        if (res.errors?.length) throw new Error(res.errors[0].message);
        setSubmission((s) => s ? { ...s, answers, status: 'submitted', submittedAt: now } : s);
      } else {
        const res = await client.models.Submission.create({
          assignmentId: assignment.id,
          studentId,
          status: 'submitted',
          answers: JSON.stringify(answers),
          submittedAt: now,
        });
        if (res.errors?.length) throw new Error(res.errors[0].message);
        if (res.data) {
          setSubmission({ ...res.data, answers, status: 'submitted', submittedAt: now });
        }
      }
      toast.success('Assignment submitted!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
      setShowConfirm(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Assignment not found.</p>
        <Button variant="ghost" onClick={() => navigate('/assignments')} className="mt-4">
          Back to assignments
        </Button>
      </div>
    );
  }

  const isSubmitted = submission?.status === 'submitted' || submission?.status === 'graded';
  const isGraded = submission?.status === 'graded';

  const actionBar = !isSubmitted ? (
    <div className="space-y-2">
      <div className="flex items-center gap-3 text-xs text-gray-400 min-h-[18px]">
        {autoSaving && (
          <span className="flex items-center gap-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            Saving…
          </span>
        )}
        {!autoSaving && lastSavedAt && !isDirty && (
          <span>Last saved {formatRelative(lastSavedAt)}</span>
        )}
        {isDirty && !autoSaving && (
          <span className="flex items-center gap-1.5 text-amber-600">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
            Unsaved changes
          </span>
        )}
      </div>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => persistDraft(false)}
          disabled={saving || autoSaving}
          className="gap-2"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save draft
        </Button>
        <Button
          onClick={handleSubmitClick}
          disabled={submitting}
          className="gap-2"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          Submit assignment
        </Button>
      </div>
    </div>
  ) : null;

  return (
    <div className="space-y-6">
      {/* Confirmation dialog */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ready to submit?</AlertDialogTitle>
            <AlertDialogDescription>
              Please double-check all your answers before submitting. Once submitted you won't be able to make any changes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Go back and review</AlertDialogCancel>
            <AlertDialogAction
              onClick={submit}
              disabled={submitting}
              className="bg-primary hover:bg-primary/90"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin mr-1.5" />}
              Yes, submit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/assignments')}
          className="gap-1.5 text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-primary/10 text-primary border-primary/20">Week {assignment.weekNumber}</span>
            {isGraded && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">Graded</span>}
            {isSubmitted && !isGraded && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-muted text-muted-foreground border-border">Submitted</span>}
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">{assignment.title}</h1>
          {assignment.description && (
            <p className="text-gray-500 text-sm mt-1">{assignment.description}</p>
          )}
        </div>
        <div className="text-right text-sm text-gray-500 shrink-0">
          <p>{assignment.totalPoints} pts total</p>
          <p className="text-xs">Due {new Date(assignment.dueDate).toLocaleDateString()}</p>
        </div>
      </div>

      {isGraded && submission?.feedback && (
        <Card className="border-emerald-200 bg-emerald-50 shadow-none">
          <CardContent className="py-4">
            <p className="text-sm font-semibold text-emerald-800 mb-1">
              Score: {submission.score}/{assignment.totalPoints}
            </p>
            <p className="text-sm text-emerald-700 leading-relaxed">{submission.feedback}</p>
          </CardContent>
        </Card>
      )}

      {/* Action bar — TOP */}
      {actionBar}

      <Separator />

      <div className="space-y-8">
        {(() => {
          let qNum = 0;
          return assignment.questions.map((q, idx) => {
            if (q.type === 'section') {
              return (
                <div key={q.id} className="pt-2">
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-100" />
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                      {q.label.replace(/^──\s*/, '').replace(/\s*──$/, '')}
                    </p>
                    <div className="h-px flex-1 bg-gray-100" />
                  </div>
                </div>
              );
            }

            if (q.type === 'resources') {
              return (
                <div key={q.id} className="space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    {q.label}
                  </p>
                  <QuestionField
                    question={q}
                    answer={answers[q.id]}
                    onChange={(val) => handleAnswerChange(q.id, val)}
                    disabled={isSubmitted}
                  />
                </div>
              );
            }

            qNum += 1;
            const hasError = incompleteIds.has(q.id);
            const isLast = assignment.questions.slice(idx + 1).every((r) => r.type === 'section');

            return (
              <div
                key={q.id}
                id={`q-${q.id}`}
                className={cn(
                  'space-y-3 rounded-lg transition-colors',
                  hasError && 'bg-red-50 ring-1 ring-red-200 p-3 -mx-3',
                )}
              >
                <div className="flex items-start gap-3">
                  <span className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5',
                    hasError ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500',
                  )}>
                    {qNum}
                  </span>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start gap-2">
                      <p className="text-sm font-medium text-gray-800 whitespace-pre-line flex-1">{q.label}</p>
                      {hasError && (
                        <span className="text-xs font-medium text-red-500 shrink-0 mt-0.5">Required</span>
                      )}
                    </div>
                    <QuestionField
                      question={q}
                      answer={answers[q.id]}
                      onChange={(val) => handleAnswerChange(q.id, val)}
                      disabled={isSubmitted}
                    />
                  </div>
                </div>
                {!hasError && !isLast && idx < assignment.questions.length - 1 && (
                  <Separator className="ml-9" />
                )}
              </div>
            );
          });
        })()}
      </div>

      {/* Action bar — BOTTOM */}
      {actionBar && <div className="pt-2">{actionBar}</div>}

      {isSubmitted && !isGraded && (
        <Card className="border-primary/20 bg-primary/5 shadow-none">
          <CardContent className="py-3">
            <p className="text-sm text-primary flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Assignment submitted. Your instructor will grade it soon.
            </p>
          </CardContent>
        </Card>
      )}
      <AskClaudeButton assignment={assignment} />
    </div>
  );
}
