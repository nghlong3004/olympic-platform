import type { ExamSpec } from './examSpec';

export interface ContestInfo {
  id: string;
  spec: ExamSpec;
  registered: boolean;
  count: number;
  total: number;
  choice: number;
  number: number;
  essay: number;
  published: boolean;
  draft: boolean;
  pending: number;
  eligible: boolean;
  attempt?: string;
  expires?: string;
  submitted?: string;
}
