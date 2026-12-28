import type { Role } from './role';

/**
 * Administrators may also verify the school. Changes revoke all sessions and are audited.
 */
export type AssignRoleBody = {
  role: Role;
  /** @maxLength 120 */
  school?: string;
  /**
     * @minLength 1
     * @maxLength 500
     */
  reason: string;
};
