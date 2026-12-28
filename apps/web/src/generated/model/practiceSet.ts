import type { LearningQuestion } from './learningQuestion';

export interface PracticeSet {
  id: string;
  name: string;
  subject: string;
  topic: string;
  source: string;
  goal: string;
  minutes: number;
  questions: LearningQuestion[];
  saved: boolean;
}
