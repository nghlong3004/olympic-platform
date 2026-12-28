import type { QuestionOption } from './questionOption';

export interface LearningQuestion {
  reserved?: boolean;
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
