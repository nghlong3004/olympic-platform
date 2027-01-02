
export type GoogleAuthorizationInputMode = typeof GoogleAuthorizationInputMode[keyof typeof GoogleAuthorizationInputMode];


export const GoogleAuthorizationInputMode = {
  login: 'login',
  register: 'register',
} as const;
