import type { Email } from './email';
import type { Otp } from './otp';
import type { Password } from './password';

export type ResetPasswordBody = {
  email: Email;
  otp: Otp;
  password: Password;
};
