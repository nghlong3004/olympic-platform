import type { HonorPerson } from './honorPerson';

export interface HonorAward {
  id: string;
  event: string;
  subject: string;
  year: number;
  organizer: string;
  category: string;
  level: string;
  ownerId: string;
  ownerName: string;
  teamId: string;
  school: string;
  prize: string;
  memberIds: string[];
  members: HonorPerson[];
  consent: string;
  postId: string;
}
