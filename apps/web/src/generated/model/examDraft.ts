import type { ExamAnswer } from './examAnswer';

export interface ExamDraft {
  attempt: string;
  revision: number;
  answers: ExamAnswer[];
}
