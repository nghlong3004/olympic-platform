import type { ContestInfo } from './contestInfo';

export interface ContestList {
  /**
     * Available on the lecturer overview only. Counts contributions waiting for review.
     * @minimum 0
     */
  pendingQuestions?: number;
  contests: ContestInfo[];
  now: string;
}
