import type { CommunityRef } from './communityRef';
import type { PostAuthor } from './postAuthor';

export interface CommunitySidebar {
  contest: CommunityRef;
  opensAt: string;
  leaders: PostAuthor[];
}
