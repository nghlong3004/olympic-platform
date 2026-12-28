import type { Email } from './email';
import type { Role } from './role';

export interface User {
  id: string;
  email: Email;
  displayName: string;
  school?: string;
  role: Role;
}
