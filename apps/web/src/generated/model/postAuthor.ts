
export interface PostAuthor {
  id: string;
  name: string;
  school: string;
  title: string;
  frame: string;
  /** Initial (empty string), owl, mountain, star or current photo token. Profile edits also accept a 160x160 JPEG data URL up to 64 KiB. */
  avatar: string;
  rating: number;
}
