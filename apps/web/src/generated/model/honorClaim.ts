import type { HonorPerson } from './honorPerson';

export interface HonorClaim {
  id: string;
  event: string;
  year: number;
  subject: string;
  organizer: string;
  category: string;
  level: string;
  prize: string;
  recipient: string;
  teamId: string;
  members: HonorPerson[];
  status: string;
  revision: string;
  reason: string;
  reviewer: string;
  submitted: string;
  reviewed: string;
  school: string;
  author: string;
  awardId: string;
  points: number;
  duplicates: string[];
  history: string[];
}
