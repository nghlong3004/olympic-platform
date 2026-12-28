import type { ExamAnswer } from './examAnswer';
import type { ExamMark } from './examMark';

export interface ExamReview {
  attempt: string;
  submitted: string;
  answered: number;
  pending: boolean;
  userId?: string;
  name?: string;
  answers?: ExamAnswer[];
  marks?: ExamMark[];
  score?: number;
  rank?: number;
  before?: number;
  after?: number;
  prize?: string;
}
