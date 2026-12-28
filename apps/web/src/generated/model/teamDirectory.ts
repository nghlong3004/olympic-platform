import type { CommunityRef } from './communityRef';
import type { TeamCandidate } from './teamCandidate';
import type { TeamRoster } from './teamRoster';

export interface TeamDirectory {
  teams: TeamRoster[];
  people: TeamCandidate[];
  sets: CommunityRef[];
}
