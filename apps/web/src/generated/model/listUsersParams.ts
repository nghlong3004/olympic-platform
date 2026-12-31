import type { Role } from './role';

export type ListUsersParams = {
  role?: Role;
  /** @maxLength 100 */
  q?: string;
};
