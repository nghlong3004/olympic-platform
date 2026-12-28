import type { CommunityRef } from './communityRef';
import type { PostAuthor } from './postAuthor';
import type { PostComment } from './postComment';

export interface FeedPost {
  id: string;
  author: PostAuthor;
  team: CommunityRef;
  award: CommunityRef;
  set: CommunityRef;
  members: CommunityRef[];
  subject: string;
  kind: string;
  title: string;
  body: string;
  createdAt: string;
  likes: number;
  commentCount: number;
  liked: boolean;
  saved: boolean;
  hidden: boolean;
  comments: PostComment[];
}
