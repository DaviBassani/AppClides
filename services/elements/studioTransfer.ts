import type { BoardState, Workspace } from '../../types';
import { generateId } from '../../utils/geometry';
import { MAX_WORKSPACES, storage } from '../../utils/storage';

export type StudioTransferResult =
  | { ok: true }
  | { ok: false; reason: 'limit' | 'storage' };

export const transferLessonToStudio = (board: BoardState, proposition: number): StudioTransferResult => {
  const saved = storage.load();
  if (saved && saved.workspaces.length >= MAX_WORKSPACES) return { ok: false, reason: 'limit' };

  const workspace: Workspace = {
    id: generateId(),
    name: `Elements · Book I · Proposition ${proposition}`,
    createdAt: Date.now(),
    ...board
  };
  const persisted = storage.save([...(saved?.workspaces || []), workspace], workspace.id);
  return persisted ? { ok: true } : { ok: false, reason: 'storage' };
};
