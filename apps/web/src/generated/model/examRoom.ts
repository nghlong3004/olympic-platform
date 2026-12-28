import type { ExamAnswer } from './examAnswer';
import type { LearningQuestion } from './learningQuestion';

export interface ExamRoom {
  attempt: string;
  name: string;
  expires: string;
  now: string;
  revision: number;
  questions: LearningQuestion[];
  answers: ExamAnswer[];
  submitted?: string;
}
