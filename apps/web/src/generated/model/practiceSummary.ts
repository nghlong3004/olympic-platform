import type { PracticeProgress } from './practiceProgress';

export interface PracticeSummary {
  id: string;
  name: string;
  subject: string;
  topic: string;
  source: string;
  goal: string;
  minutes: number;
  questions: PracticeProgress[];
  saved: boolean;
}
