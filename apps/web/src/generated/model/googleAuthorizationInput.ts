import type { GoogleAuthorizationInputMode } from './googleAuthorizationInputMode';

export interface GoogleAuthorizationInput {
  mode: GoogleAuthorizationInputMode;
  teach?: boolean;
  /** @maxLength 512 */
  returnTo?: string;
}
