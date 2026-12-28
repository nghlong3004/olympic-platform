
export type Role = typeof Role[keyof typeof Role];


export const Role = {
  student: 'student',
  team_leader: 'team_leader',
  lecturer: 'lecturer',
  school_representative: 'school_representative',
  admin: 'admin',
} as const;
