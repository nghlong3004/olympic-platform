import type { CommunityRef } from './communityRef';
import type { PostAuthor } from './postAuthor';
import type { ProfileRating } from './profileRating';
import type { ProfileResult } from './profileResult';

export interface PublicProfile {
  /** Landscape preset (sunrise, dusk or night) */
  cover?: string;
  /**
     * @minimum 1
     * @maximum 50
     */
  dailyGoal?: number;
  /** Current consecutive practice days, owner only */
  streak?: number;
  /** Distinct questions tried today in Vietnam, owner only */
  practicedToday?: number;
  person: PostAuthor;
  faculty: string;
  bio: string;
  subject: string;
  badges: string[];
  honor: number;
  xp: number;
  ratings: ProfileRating[];
  awards: CommunityRef[];
  results: ProfileResult[];
  legalName: string;
  renameAfter: string;
}
