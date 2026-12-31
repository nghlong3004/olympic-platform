import type { DailyPrompt } from './dailyPrompt';
import type { ResumePracticeSet } from './resumePracticeSet';

export interface DailyPractice {
  daily?: DailyPrompt;
  completed: boolean;
  resume?: ResumePracticeSet;
}
