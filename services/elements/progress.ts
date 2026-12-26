import { parseBoardState } from '../collabProtocol';
import type { BoardState } from '../../types';

const STORAGE_KEY = 'euclides_elements_book1_heath_v1';

export interface LessonProgress {
  board: BoardState;
  step: number;
  completed: boolean;
}

type ProgressStore = Record<string, LessonProgress>;

const readStore = (): ProgressStore => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const result: ProgressStore = {};
    for (const [id, candidate] of Object.entries(value)) {
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) continue;
      const record = candidate as Record<string, unknown>;
      const board = parseBoardState(record.board);
      if (!board || typeof record.step !== 'number' || !Number.isInteger(record.step) || record.step < 0) continue;
      result[id] = { board, step: record.step, completed: record.completed === true };
    }
    return result;
  } catch {
    return {};
  }
};

export const loadLessonProgress = (lessonId: string, stepCount: number): LessonProgress | null => {
  if (typeof localStorage === 'undefined') return null;
  const progress = readStore()[lessonId];
  if (!progress) return null;
  return { ...progress, step: Math.min(progress.step, stepCount - 1) };
};

export const saveLessonProgress = (lessonId: string, progress: LessonProgress) => {
  try {
    const store = readStore();
    store[lessonId] = progress;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // The lesson remains usable when storage is unavailable or full.
  }
};
