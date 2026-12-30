
export type ListPostsParams = {
  feed?: string;
  author?: string;
  team?: string;
  /** Exact post kind, applied before pagination. */
  kind?: string;
  /** Exact subject code. */
  subject?: string;
  /** Case-insensitive substring of the title or body. */
  search?: string;
  page?: string;
};
