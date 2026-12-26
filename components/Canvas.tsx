import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { ToolType, Point, GeometricShape, TextLabel, BoardState, ShapeType } from '../types';
import clsx from 'clsx';
import { useCanvasInteraction } from '../hooks/useCanvasInteraction';
import Grid from './canvas/Grid';
import { ShapeRenderer, GhostShapeRenderer } from './canvas/ShapeRenderer';
import PointRenderer from './canvas/PointRenderer';
import TextRenderer from './canvas/TextRenderer';
import LiveCursors from './canvas/LiveCursors';
import StyleMenu from './StyleMenu';
import Loupe from './canvas/Loupe';
import { Language, t } from '../utils/i18n';
import { getViewportBounds, ViewportBounds } from '../utils/geometry';
import { PeerPresence } from '../services/collab';

interface CanvasProps {
  tool: ToolType;
  points: Record<string, Point>;
  shapes: GeometricShape[];
  texts: Record<string, TextLabel>;
  setPoints: React.Dispatch<React.SetStateAction<Record<string, Point>>>;
  setShapes: React.Dispatch<React.SetStateAction<GeometricShape[]>>;
  setTexts: React.Dispatch<React.SetStateAction<Record<string, TextLabel>>>;
  updateBoard: React.Dispatch<React.SetStateAction<BoardState>>;
  view: { x: number; y: number; k: number };
  setView: React.Dispatch<React.SetStateAction<{ x: number; y: number; k: number }>>;
  showGrid: boolean;
  snapToGrid: boolean;
  lang: Language;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  peers?: PeerPresence[];
  onCursorMove?: (cursor: { x: number; y: number } | null) => void;
  /** Receives the live SVG element for features like PNG export. */
  svgRef?: React.MutableRefObject<SVGSVGElement | null>;
  /** Shows the standalone Studio instructions and support footer. */
  showChrome?: boolean;
  /** Requires Ctrl/Command + wheel for zoom, leaving normal wheel scroll to the page. */
  requireWheelModifier?: boolean;
}

const Canvas: React.FC<CanvasProps> = ({
  tool,
  points,
  shapes,
  texts,
  setPoints,
  setShapes,
  setTexts,
  updateBoard,
  view,
  setView,
  showGrid,
  snapToGrid,
  lang,
  selectedIds,
  setSelectedIds,
   peers = [],
   onCursorMove,
   svgRef,
   showChrome = true,
   requireWheelModifier = false
 }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  
  const {
    handleMouseDown, handleMouseMove, handleMouseUp,
    handleTouchStart, handleTouchMove, handleTouchEnd,
    cursor, draftStartId, draggingId, hoveredId, hoveredIntersection, isPanning, isEraseHover,
    touchPos,
  } = useCanvasInteraction({
    tool, points, shapes, texts, setPoints, setShapes, setTexts, view, setView, snapToGrid, containerRef,
    requireWheelModifier,
    externalSelection: { selectedIds, setSelectedIds, editingTextId, setEditingTextId }
  });

  const cursorClass = isPanning
    ? "cursor-grabbing"
    : tool === ToolType.SELECT
      ? "cursor-default"
      : tool === ToolType.ERASER
        ? (isEraseHover ? "cursor-pointer" : "cursor-crosshair")
        : "cursor-crosshair";

  const handleUpdateColor = (color: string) => {
      if (selectedIdSet.size === 0) return;
      updateBoard(current => ({
        points: Object.fromEntries(Object.entries(current.points).map(([id, point]) => [
          id,
          selectedIdSet.has(id) ? { ...point, color } : point
        ])),
        shapes: current.shapes.map(shape => selectedIdSet.has(shape.id) ? { ...shape, color } : shape),
        texts: Object.fromEntries(Object.entries(current.texts).map(([id, text]) => [
          id,
          selectedIdSet.has(id) ? { ...text, color } : text
        ]))
      }));
  };

  const draftShapeType: ShapeType | null = tool === ToolType.SEGMENT ? 'segment'
    : tool === ToolType.LINE ? 'line'
      : tool === ToolType.RAY ? 'ray'
        : tool === ToolType.CIRCLE ? 'circle'
          : null;

  // Focus textarea when editing starts
  useEffect(() => {
    if (editingTextId && textareaRef.current) {
        // Small timeout to ensure render is complete and keyboard pops up on mobile
        setTimeout(() => {
            textareaRef.current?.focus();
        }, 50);
    }
  }, [editingTextId]);

  // Effective visual sizes
  const visualScale = 1 / view.k;
  const strokeWidth = 2 * visualScale;
  const pointRadius = 4 * visualScale;
  const pointHoverRadius = 8 * visualScale;
  const axisWidth = 1.5 * visualScale;
  const intersectionRadius = 3 * visualScale;

  // Viewport bounds in world coordinates for clipping infinite lines/rays
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => setContainerSize({ width: el.clientWidth, height: el.clientHeight });
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const viewportBounds: ViewportBounds = useMemo(
    () => getViewportBounds(view, containerSize.width, containerSize.height),
    [view, containerSize.width, containerSize.height]
  );

  const instructions = t[lang].canvas.instructions;

  // Broadcast cursor world position to peers (presence throttles further inside CollabSession)
  const handleCursorBroadcast = useCallback((e: React.MouseEvent) => {
    if (!onCursorMove) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onCursorMove({
      x: (e.clientX - rect.left - view.x) / view.k,
      y: (e.clientY - rect.top - view.y) / view.k
    });
  }, [onCursorMove, view.x, view.y, view.k]);

  const handleMouseLeaveWithCursor = useCallback((e: React.MouseEvent) => {
    onCursorMove?.(null);
    handleMouseUp(e);
  }, [onCursorMove, handleMouseUp]);

  return (
    <div 
      ref={containerRef}
      className={clsx(
        "relative w-full h-full overflow-hidden touch-none select-none",
        cursorClass
      )}
      onMouseDown={handleMouseDown}
      onMouseMove={(e) => { handleMouseMove(e); handleCursorBroadcast(e); }}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeaveWithCursor}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onClick={(e) => {
         // Deselect logic handled mostly in interaction hook, but safety check here
      }}
    >
      <svg ref={svgRef} className="w-full h-full pointer-events-none">
        
        <g transform={`translate(${view.x}, ${view.y}) scale(${view.k})`}>
            {/* Grid */}
            <Grid size={20} show={showGrid} axisWidth={axisWidth} visualScale={visualScale} viewportBounds={viewportBounds} />

            {/* Render Existing Shapes */}
            {shapes.map(shape => {
                const p1 = points[shape.p1];
                const p2 = points[shape.p2];
                if (!p1 || !p2) return null;
                return (
                    <ShapeRenderer
                        key={shape.id}
                        shape={shape}
                        p1={p1}
                        p2={p2}
                        strokeWidth={strokeWidth}
                        isSelected={selectedIdSet.has(shape.id)}
                        viewportBounds={viewportBounds}
                    />
                );
            })}
            
            {/* Render Texts */}
            {texts && Object.values(texts).map(text => (
                editingTextId !== text.id && (
                    <TextRenderer 
                        key={text.id} 
                        text={text} 
                        visualScale={visualScale}
                        isSelected={selectedIdSet.has(text.id)}
                    />
                )
            ))}

            {/* Render Ghost Shape */}
            {draftShapeType && draftStartId && points[draftStartId] && (
                <GhostShapeRenderer
                    type={draftShapeType}
                    p1={points[draftStartId]}
                    cursor={cursor}
                    strokeWidth={strokeWidth}
                    visualScale={visualScale}
                    viewportBounds={viewportBounds}
                />
            )}

            {/* Render Snap Intersection Marker */}
            {hoveredIntersection && (
               <circle
                  cx={hoveredIntersection.x}
                  cy={hoveredIntersection.y}
                  r={intersectionRadius}
                  fill="#64748b"
                  opacity={0.7}
                  className="pointer-events-none"
               />
            )}

            {/* Render Points */}
            {Object.values(points).map((p: Point) => (
                <PointRenderer
                    key={p.id}
                    point={p}
                    radius={pointRadius}
                    hoverRadius={pointHoverRadius}
                    isActive={hoveredId === p.id || draftStartId === p.id || draggingId === p.id}
                    isSelected={selectedIdSet.has(p.id)}
                    isDraftStart={draftStartId === p.id}
                    strokeWidth={strokeWidth}
                    visualScale={visualScale}
                />
            ))}
        </g>
      </svg>

      {/* Remote peers' cursors stay a constant screen size, Excalidraw-style */}
      <LiveCursors peers={peers} view={view} />

      {/* Text Editing Overlay */}
      {editingTextId && texts[editingTextId] && (
          <textarea
            ref={textareaRef}
            className="absolute bg-white/80 border border-blue-400 rounded p-1 outline-none resize-none overflow-hidden text-slate-800 shadow-sm z-10"
            style={{
                left: texts[editingTextId].x * view.k + view.x,
                top: texts[editingTextId].y * view.k + view.y - (16 * visualScale * view.k), // Adjust for font size scaling visual
                fontSize: 16, // Use standard px size for input for readability
                color: texts[editingTextId].color || '#334155',
                minWidth: '100px', // Ensure it is visible even if empty
                minHeight: '32px'
            }}
            value={texts[editingTextId].content}
            onChange={(e) => {
                setTexts(prev => ({
                    ...prev,
                    [editingTextId]: { ...prev[editingTextId], content: e.target.value }
                }));
            }}
            onBlur={() => {
                // Garbage collect empty texts on finish
                if (!texts[editingTextId].content || texts[editingTextId].content.trim() === '') {
                    setTexts(prev => {
                        const next = { ...prev };
                        delete next[editingTextId];
                        return next;
                    });
                }
                setEditingTextId(null);
            }}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    // Trigger blur to save/cleanup
                    e.currentTarget.blur();
                }
                e.stopPropagation(); // Prevent global shortcuts like 'Delete' from triggering while typing
            }}
            onMouseDown={(e) => e.stopPropagation()} // Prevent creating new texts while clicking inside textarea
          />
      )}
      
      {/* Loupe for Mobile Precision */}
      {touchPos && (
        <Loupe 
            screenX={touchPos.x} 
            screenY={touchPos.y} 
            view={view}
            points={points}
            shapes={shapes}
            showGrid={showGrid}
            selectedIds={selectedIds}
        />
      )}

      {/* Style Menu Popup */}
      <StyleMenu selectedCount={selectedIds.length} onUpdateColor={handleUpdateColor} />

      <div className={clsx(
        "absolute bottom-6 left-6 text-xs text-slate-400 select-none pointer-events-none z-10",
        showChrome ? "hidden md:block" : "hidden"
      )}>
         <div className="font-medium text-slate-500 mb-1">{t[lang].canvas.scale}: {view.k.toFixed(2)}x</div>
         {tool === ToolType.POINT && instructions.POINT}
         {tool === ToolType.SELECT && instructions.SELECT}
         {tool === ToolType.SEGMENT && instructions.SEGMENT}
         {tool === ToolType.LINE && instructions.LINE}
         {tool === ToolType.RAY && instructions.RAY}
         {tool === ToolType.CIRCLE && instructions.CIRCLE}
         {tool === ToolType.TEXT && instructions.TEXT}
         
         <div 
             className="mt-2 pt-2 border-t border-slate-200/50 flex flex-col gap-1 pointer-events-auto opacity-70 hover:opacity-100 transition-opacity"
             onMouseDown={(e) => e.stopPropagation()}
         >
            <span className="font-medium">{t[lang].canvas.version}</span>
            <a 
              href="https://buymeacoffee.com/bassani" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-amber-600 hover:text-amber-500 transition-colors flex items-center gap-1.5"
            >
              <span>☕</span> {t[lang].canvas.support}
            </a>
         </div>
      </div>
    </div>
  );
};

export default Canvas;
