import { useCallback, useRef, useState } from 'react';
import type { BoardState } from '../types';

const resolve = (action: React.SetStateAction<BoardState>, current: BoardState) =>
  typeof action === 'function' ? action(current) : action;

export const useLessonBoard = (initialBoard: BoardState, restoredBoard?: BoardState) => {
  const [board, setBoardState] = useState<BoardState>(restoredBoard || initialBoard);
  const boardRef = useRef(board);
  const [past, setPast] = useState<BoardState[]>([]);
  const [future, setFuture] = useState<BoardState[]>([]);

  const commit = useCallback((next: BoardState) => {
    boardRef.current = next;
    setBoardState(next);
  }, []);

  const updateBoard = useCallback((action: React.SetStateAction<BoardState>) => {
    const current = boardRef.current;
    const next = resolve(action, current);
    if (next === current) return;
    setPast(previous => [...previous, current].slice(-50));
    setFuture([]);
    commit(next);
  }, [commit]);

  const undo = useCallback(() => {
    if (!past.length) return;
    const previous = past[past.length - 1];
    setPast(current => current.slice(0, -1));
    setFuture(current => [boardRef.current, ...current]);
    commit(previous);
  }, [commit, past]);

  const redo = useCallback(() => {
    if (!future.length) return;
    const next = future[0];
    setPast(current => [...current, boardRef.current]);
    setFuture(current => current.slice(1));
    commit(next);
  }, [commit, future]);

  const replaceBoard = useCallback((next: BoardState) => {
    setPast([]);
    setFuture([]);
    commit(next);
  }, [commit]);

  return {
    board,
    updateBoard,
    replaceBoard,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0
  };
};
