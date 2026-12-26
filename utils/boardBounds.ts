import type { BoardState } from '../types';
import { distance } from './geometry';

export interface BoardBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export const getBoardBounds = (board: BoardState, padding = 48): BoardBounds => {
  const xs = Object.values(board.points).flatMap(point => [point.x]);
  const ys = Object.values(board.points).flatMap(point => [point.y]);

  board.shapes.forEach(shape => {
    if (shape.type !== 'circle') return;
    const centre = board.points[shape.p1];
    const radiusPoint = board.points[shape.p2];
    if (!centre || !radiusPoint) return;
    const radius = distance(centre, radiusPoint);
    xs.push(centre.x - radius, centre.x + radius);
    ys.push(centre.y - radius, centre.y + radius);
  });

  Object.values(board.texts).forEach(text => {
    xs.push(text.x, text.x + text.content.length * 10);
    ys.push(text.y - 20, text.y + 8);
  });

  if (!xs.length || !ys.length) return { minX: -200, minY: -150, maxX: 200, maxY: 150 };
  return {
    minX: Math.min(...xs) - padding,
    minY: Math.min(...ys) - padding,
    maxX: Math.max(...xs) + padding,
    maxY: Math.max(...ys) + padding
  };
};
