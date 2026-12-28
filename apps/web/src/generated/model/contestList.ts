import type { ContestInfo } from './contestInfo';

export interface ContestList {
  contests: ContestInfo[];
  now: string;
}
