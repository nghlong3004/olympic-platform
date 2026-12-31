import type { PersonalStanding } from './personalStanding';
import type { Standing } from './standing';

export interface StandingPage {
  items: Standing[];
  schools: string[];
  total: number;
  page: number;
  size: number;
  self?: PersonalStanding;
}
