
export interface LecturerApplication {
  /**
     * @minLength 2
     * @maxLength 120
     */
  school: string;
  /**
     * @minLength 10
     * @maxLength 500
     */
  message: string;
}
