import type { HonorPerson } from './honorPerson';

export interface HonorTeam {
  id: string;
  name: string;
  subject: string;
  school: string;
  captain: HonorPerson;
  members: HonorPerson[];
  setIds: string[];
  joined: boolean;
}
