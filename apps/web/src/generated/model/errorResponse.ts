import type { Problem } from './problem';

/**
 * Invalid input/OTP (422), unauthenticated (401), forbidden (403), not found (404), rate limited (429) or server error (500).
 */
export type ErrorResponse = Problem;
