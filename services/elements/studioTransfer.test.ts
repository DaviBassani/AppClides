import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Workspace } from '../../types';
import { storage } from '../../utils/storage';
import { BOOK_ONE_LESSONS } from './bookOne';
import { transferLessonToStudio } from './studioTransfer';

const values = new Map<string, string>();

const workspace = (index: number): Workspace => ({
  id: `workspace-${index}`,
  name: `Board ${index}`,
  createdAt: index,
  points: {},
  shapes: [],
  texts: {}
});

beforeEach(() => {
  values.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) || null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key)
  });
});

describe('lesson to Studio transfer', () => {
  it('persists and activates the transferred board', () => {
    const board = BOOK_ONE_LESSONS[0].finalBoard;
    expect(transferLessonToStudio(board, 1)).toEqual({ ok: true });
    const saved = storage.load();
    expect(saved?.workspaces).toHaveLength(1);
    expect(saved?.workspaces[0].points).toEqual(board.points);
    expect(saved?.activeId).toBe(saved?.workspaces[0].id);
  });

  it('refuses to overwrite fifty valid workspaces', () => {
    const workspaces = Array.from({ length: 50 }, (_, index) => workspace(index));
    expect(storage.save(workspaces, workspaces[0].id)).toBe(true);

    expect(transferLessonToStudio(BOOK_ONE_LESSONS[0].initialBoard, 1)).toEqual({ ok: false, reason: 'limit' });
    expect(storage.load()?.workspaces).toHaveLength(50);
  });

  it('reports storage denial instead of navigating as if it succeeded', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => { throw new DOMException('Denied', 'SecurityError'); }
    });
    expect(transferLessonToStudio(BOOK_ONE_LESSONS[0].initialBoard, 1)).toEqual({ ok: false, reason: 'storage' });
  });
});
