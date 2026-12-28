
export interface ExamAppeal {
  /** Administrator's note for the owning lecturer, empty until referred. */
  referral: string;
  student: string;
  answer: string;
  comment: string;
  id: string;
  name: string;
  attempt: string;
  question: string;
  reason: string;
}
