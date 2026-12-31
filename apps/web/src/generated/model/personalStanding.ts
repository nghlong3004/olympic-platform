
export interface PersonalStanding {
  rank: number;
  score: number;
  /** Points to the next higher distinct score. Zero for first place. */
  gap: number;
  page: number;
}
