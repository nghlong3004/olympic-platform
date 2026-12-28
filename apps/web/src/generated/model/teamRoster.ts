
export interface TeamRoster {
  id: string;
  name: string;
  school: string;
  subject: string;
  captainId: string;
  memberIds: string[];
  setIds: string[];
  revision: number;
}
