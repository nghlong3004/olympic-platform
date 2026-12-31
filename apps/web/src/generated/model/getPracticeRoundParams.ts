import type { GetPracticeRoundCount } from './getPracticeRoundCount';
import type { GetPracticeRoundMode } from './getPracticeRoundMode';

export type GetPracticeRoundParams = {
  mode: GetPracticeRoundMode;
  /** Used for quick practice only. */
  count?: GetPracticeRoundCount;
};
