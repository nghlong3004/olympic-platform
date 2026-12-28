
export interface ExamResponse {
  /** Forward to the contest owner for review (admin only). */
  refer?: boolean;
  message: string;
}
