
export type GetPracticeRoundMode = typeof GetPracticeRoundMode[keyof typeof GetPracticeRoundMode];


export const GetPracticeRoundMode = {
  quick: 'quick',
  daily: 'daily',
  mistakes: 'mistakes',
} as const;
