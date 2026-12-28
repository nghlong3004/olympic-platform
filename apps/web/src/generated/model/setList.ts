import type { LearningQuestion } from './learningQuestion';
import type { PracticeSet } from './practiceSet';

export interface SetList {
  sets: PracticeSet[];
  mistakes: LearningQuestion[];
  daily?: LearningQuestion;
  completed: boolean;
}
