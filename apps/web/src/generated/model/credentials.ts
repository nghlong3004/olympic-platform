import type { Email } from './email';
import type { Password } from './password';

export interface Credentials {
  email: Email;
  password: Password;
}
