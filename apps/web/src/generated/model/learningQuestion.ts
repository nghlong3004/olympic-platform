import type { QuestionOption } from './questionOption';

export interface LearningQuestion {
  /** Only in the lecturer bank. An unpublished contest already uses this question. */
  reserved?: boolean;
  /** Only in the lecturer bank. Students may already know this question through practice, a published exam or a student contribution. */
  previouslySeen?: boolean;
  id: string;
  subject: string;
  topic: string;
  kind: string;
  text: string;
  options: QuestionOption[];
  hint?: string;
  state?: string;
  answer?: string;
  solution?: string;
  tolerance?: number;
  rubric?: string;
  pending?: boolean;
  points?: number;
}
