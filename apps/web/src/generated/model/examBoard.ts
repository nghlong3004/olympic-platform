import type { ExamReview } from './examReview';
import type { LearningQuestion } from './learningQuestion';

export interface ExamBoard {
  name: string;
  now: string;
  close: string;
  total: number;
  published: boolean;
  rated: boolean;
  questions: LearningQuestion[];
  entries: ExamReview[];
  mine?: ExamReview;
}
