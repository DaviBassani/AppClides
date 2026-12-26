import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadLessonProgress, saveLessonProgress } from './progress';
import { BOOK_ONE_LESSONS } from './bookOne';

const values = new Map<string, string>();

beforeEach(() => {
  values.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) || null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key)
  });
});

describe('Elements lesson progress', () => {
  it('round-trips a validated board, current step, and completion', () => {
    const lesson = BOOK_ONE_LESSONS[0];
    saveLessonProgress(lesson.slug, { board: lesson.finalBoard, step: 4, completed: true });
    expect(loadLessonProgress(lesson.slug, lesson.steps.length)).toEqual({
      board: lesson.finalBoard,
      step: 4,
      completed: true
    });
  });

  it('drops malformed sessions instead of breaking lesson startup', () => {
    values.set('euclides_elements_book1_heath_v1', JSON.stringify({
      'proposition-1': { board: { points: null }, step: -4, completed: true }
    }));
    expect(loadLessonProgress('proposition-1', 5)).toBeNull();
  });

  it('continues without progress when storage access is denied', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new DOMException('Denied', 'SecurityError'); }
    });
    expect(() => loadLessonProgress('proposition-1', 5)).not.toThrow();
    expect(loadLessonProgress('proposition-1', 5)).toBeNull();
  });

  it('clamps a step if the lesson definition becomes shorter', () => {
    const lesson = BOOK_ONE_LESSONS[0];
    saveLessonProgress(lesson.slug, { board: lesson.initialBoard, step: 20, completed: false });
    expect(loadLessonProgress(lesson.slug, 5)?.step).toBe(4);
  });
});
