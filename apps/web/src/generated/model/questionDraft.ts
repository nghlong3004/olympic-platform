import type { QuestionOption } from './questionOption';

export interface QuestionDraft {
  subject: string;
  topic: string;
  kind: string;
  text: string;
  options: QuestionOption[];
  hint: string;
  answer: string;
  solution: string;
  tolerance: number;
  rubric: string;
}
