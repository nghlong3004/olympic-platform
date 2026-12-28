import type { Email } from './email';
import type { Password } from './password';

export type RegisterBody = {
  email: Email;
  password: Password;
  /**
     * @minLength 3
     * @maxLength 30
     */
  displayName: string;
};
