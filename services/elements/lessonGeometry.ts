import type { BoardState, GeometricShape, Point } from '../../types';

export interface WorldPoint {
  x: number;
  y: number;
}

const SNAP_TOLERANCE = 8;

export const pointAt = (
  board: BoardState,
  expected: WorldPoint,
  tolerance = SNAP_TOLERANCE
): Point | null => Object.values(board.points).find(point =>
  Math.hypot(point.x - expected.x, point.y - expected.y) <= tolerance
) || null;

export const hasShape = (
  board: BoardState,
  type: GeometricShape['type'],
  first: WorldPoint,
  second: WorldPoint,
  directed = false
): boolean => {
  const p1 = pointAt(board, first);
  const p2 = pointAt(board, second);
  if (!p1 || !p2) return false;

  return board.shapes.some(shape => shape.type === type && (
    (shape.p1 === p1.id && shape.p2 === p2.id) ||
    (!directed && shape.p1 === p2.id && shape.p2 === p1.id)
  ));
};

export const equilateralPoint = (a: WorldPoint, b: WorldPoint): WorldPoint => ({
  x: (a.x + b.x) / 2 + (b.y - a.y) * Math.sqrt(3) / 2,
  y: (a.y + b.y) / 2 - (b.x - a.x) * Math.sqrt(3) / 2
});

export const pointAlong = (
  origin: WorldPoint,
  through: WorldPoint,
  distance: number
): WorldPoint => {
  const length = Math.hypot(through.x - origin.x, through.y - origin.y);
  if (length === 0) return { ...origin };
  return {
    x: origin.x + (through.x - origin.x) * distance / length,
    y: origin.y + (through.y - origin.y) * distance / length
  };
};

export const distanceBetween = (a: WorldPoint, b: WorldPoint) =>
  Math.hypot(a.x - b.x, a.y - b.y);
