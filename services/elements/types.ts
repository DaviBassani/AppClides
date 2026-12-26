import type { BoardState } from '../../types';
import { ToolType } from '../../types';

export interface LessonStep {
  id: string;
  title: string;
  instruction: string;
  reference: string;
  tool: ToolType;
  validate: (board: BoardState) => boolean;
  actionLabel?: string;
  apply?: (board: BoardState) => BoardState;
}

export interface ElementLesson {
  number: 1 | 2 | 3;
  slug: string;
  title: string;
  statement: string;
  solution: string[];
  demonstration: string[];
  initialBoard: BoardState;
  finalBoard: BoardState;
  steps: LessonStep[];
}
