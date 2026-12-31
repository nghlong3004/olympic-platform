import type { AccessChange } from './accessChange';
import type { AdminOverviewRolesItem } from './adminOverviewRolesItem';

export interface AdminOverview {
  roles: AdminOverviewRolesItem[];
  /** Number of distinct nonempty verified schools */
  schools: number;
  /** Number of lecturer applications awaiting review */
  pending: number;
  /** Accounts created in the last seven days */
  newAccounts: number;
  changes: AccessChange[];
}
