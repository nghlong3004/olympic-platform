
export interface PostReport {
  id: string;
  sender: string;
  title: string;
  postId: string;
  commentId: string;
  reason: string;
  createdAt: string;
  decision: string;
  actor: string;
  resolvedAt: string;
  hidden: boolean;
}
