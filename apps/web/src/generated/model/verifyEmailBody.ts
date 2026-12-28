import type { Email } from './email';
import type { Otp } from './otp';
import type { Password } from './password';

export type VerifyEmailBody = {
  password: Password;
  email: Email;
  otp: Otp;
};
