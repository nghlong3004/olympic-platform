
export interface ProfileEdit {
  /** Landscape preset (sunrise, dusk or night) */
  cover?: string;
  /**
     * @minimum 1
     * @maximum 50
     */
  dailyGoal?: number;
  name: string;
  /** Initial (empty string), owl, mountain, star or current photo token. Profile edits also accept a 160x160 JPEG data URL up to 64 KiB. */
  avatar: string;
  bio: string;
  subject: string;
}
