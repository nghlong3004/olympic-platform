
export interface LecturerDecision {
  approve: boolean;
  /**
     * @minLength 1
     * @maxLength 500
     */
  reason: string;
}
