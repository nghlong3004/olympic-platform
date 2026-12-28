import type { BrowserSession } from './browserSession';

/**
 * Access JWT and public user profile. Refresh JWT is only in the cookie.
 */
export type SessionResponse = BrowserSession;
