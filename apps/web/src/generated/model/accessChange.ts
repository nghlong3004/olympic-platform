import type { Role } from './role';

export interface AccessChange {
  id: string;
  actor: string;
  target: string;
  previousRole: Role;
  role: Role;
  previousSchool: string;
  school: string;
  changedAt: string;
  reason: string;
}
