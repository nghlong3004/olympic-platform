
export interface LecturerRequest {
  id: string;
  userId: string;
  name: string;
  email: string;
  school: string;
  message: string;
  /** pending, approved or rejected */
  status: string;
  reason: string;
  submittedAt: string;
}
