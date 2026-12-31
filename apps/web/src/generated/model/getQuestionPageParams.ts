import type { GetQuestionPageSubject } from './getQuestionPageSubject';

export type GetQuestionPageParams = {
  /**
   * @minimum 1
   * @maximum 1000000
   */
  page?: number;
  subject?: GetQuestionPageSubject;
  /** @maxLength 300 */
  search?: string;
  pending?: boolean;
  /** Exclude questions reserved for unpublished contests when choosing a paper. */
  available?: boolean;
  /**
   * Up to twenty comma-separated question IDs to prioritize within the authorized results.
   * @maxLength 1024
   */
  recent?: string;
};
