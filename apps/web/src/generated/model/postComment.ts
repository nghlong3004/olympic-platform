import type { PostAuthor } from './postAuthor';

export interface PostComment {
  id: string;
  author: PostAuthor;
  body: string;
  createdAt: string;
  hidden: boolean;
}
