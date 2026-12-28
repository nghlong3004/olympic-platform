import type { CommunityRef } from './communityRef';
import type { PostAuthor } from './postAuthor';
import type { ProfileRating } from './profileRating';
import type { ProfileResult } from './profileResult';

export interface PublicProfile {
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
