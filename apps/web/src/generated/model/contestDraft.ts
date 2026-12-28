import type { ExamSpec } from './examSpec';
import type { PaperItem } from './paperItem';

export interface ContestDraft {
  spec: ExamSpec;
  paper: PaperItem[];
  draft: boolean;
}
