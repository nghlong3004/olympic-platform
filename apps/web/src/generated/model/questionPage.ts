import type { LearningQuestion } from './learningQuestion';

export interface QuestionPage {
  questions: LearningQuestion[];
  total: number;
  pending: number;
  size: number;
}
