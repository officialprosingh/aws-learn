export type QuestionType = 'yesno' | 'text' | 'screenshot' | 'checkbox' | 'section' | 'resources';

export interface ResourceLink {
  title: string;
  url: string;
  description?: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  label: string;
  required?: boolean;
  links?: ResourceLink[];
}

export interface Assignment {
  id: string;
  weekNumber: number;
  title: string;
  description?: string | null;
  dueDate: string;
  totalPoints: number;
  questions: Question[];
}

export interface AnswerMap {
  [questionId: string]: string | boolean;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: 'draft' | 'submitted' | 'graded';
  answers: AnswerMap;
  score?: number | null;
  feedback?: string | null;
  submittedAt?: string | null;
}
