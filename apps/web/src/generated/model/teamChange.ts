import type { TeamRoster } from './teamRoster';

export interface TeamChange {
  team: TeamRoster;
  reason: string;
}
