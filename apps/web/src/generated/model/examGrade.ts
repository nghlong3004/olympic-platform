import type { ExamMark } from './examMark';

export interface ExamGrade {
  attempt: string;
  marks: ExamMark[];
  prize: string;
}
