import React, { useId } from 'react';
import type { BoardState } from '../../types';
import { getBoardBounds } from '../../utils/boardBounds';
import { ShapeRenderer } from '../canvas/ShapeRenderer';
import PointRenderer from '../canvas/PointRenderer';
import TextRenderer from '../canvas/TextRenderer';

interface StaticBoardProps {
  board: BoardState;
  label: string;
  compact?: boolean;
}

const StaticBoard: React.FC<StaticBoardProps> = ({ board, label, compact = false }) => {
  const patternId = useId();
  const bounds = getBoardBounds(board, compact ? 28 : 44);
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;

  return (
    <svg
      viewBox={`${bounds.minX} ${bounds.minY} ${width} ${height}`}
      className="block h-full w-full bg-slate-50"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect x={bounds.minX} y={bounds.minY} width={width} height={height} fill={`url(#${patternId})`} />
      {board.shapes.map(shape => {
        const p1 = board.points[shape.p1];
        const p2 = board.points[shape.p2];
        if (!p1 || !p2) return null;
        return (
          <ShapeRenderer
            key={shape.id}
            shape={shape}
            p1={p1}
            p2={p2}
            strokeWidth={compact ? 2.8 : 2.2}
            viewportBounds={bounds}
          />
        );
      })}
      {Object.values(board.texts).map(text => (
        <TextRenderer key={text.id} text={text} visualScale={1} isSelected={false} />
      ))}
      {Object.values(board.points).map(point => (
        <PointRenderer
          key={point.id}
          point={point}
          radius={compact ? 5 : 4}
          hoverRadius={compact ? 5 : 4}
          isActive={false}
          isSelected={false}
          isDraftStart={false}
          strokeWidth={1.2}
          visualScale={compact ? 1.25 : 1}
        />
      ))}
    </svg>
  );
};

export default StaticBoard;
