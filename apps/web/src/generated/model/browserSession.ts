import type { User } from './user';

export interface BrowserSession {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: 900;
  user: User;
}
