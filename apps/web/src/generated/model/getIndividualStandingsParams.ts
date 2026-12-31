import type { GetIndividualStandingsMetric } from './getIndividualStandingsMetric';
import type { GetIndividualStandingsSubject } from './getIndividualStandingsSubject';

export type GetIndividualStandingsParams = {
  metric?: GetIndividualStandingsMetric;
  /** Rating only. Defaults to ALG for Rating. */
  subject?: GetIndividualStandingsSubject;
  /** @maxLength 255 */
  school?: string;
  /**
   * @minimum 1
   * @maximum 1000000
   */
  page?: number;
  /**
   * @minimum 1
   * @maximum 20
   */
  size?: number;
};
