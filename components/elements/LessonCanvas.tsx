import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  ExternalLink,
  Grid3X3,
  Magnet,
  Maximize,
  MessageSquare,
  RotateCcw,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import clsx from 'clsx';
import Canvas from '../Canvas';
import Toolbar from '../Toolbar';
import { ToolType } from '../../types';
import type { BoardState, GeometricShape, Point, TextLabel, Workspace } from '../../types';
import type { ElementLesson } from '../../services/elements/types';
import { loadLessonProgress, saveLessonProgress } from '../../services/elements/progress';
import { useLessonBoard } from '../../hooks/useLessonBoard';
import { getBoardBounds } from '../../utils/boardBounds';

const Chat = lazy(() => import('../Chat'));

type CanvasMode = 'guided' | 'explore';

interface LessonCanvasProps {
  lesson: ElementLesson;
  initialMode: 'guided' | 'solution';
  onClose: () => void;
  onOpenStudio: (board: BoardState) => void;
}

const LessonCanvas: React.FC<LessonCanvasProps> = ({ lesson, initialMode, onClose, onOpenStudio }) => {
  const restored = useMemo(
    () => initialMode === 'guided' ? loadLessonProgress(lesson.slug, lesson.steps.length) : null,
    [initialMode, lesson]
  );
  const initialBoard = initialMode === 'solution' ? lesson.finalBoard : restored?.board || lesson.initialBoard;
  const { board, updateBoard, replaceBoard, undo, redo, canUndo, canRedo } = useLessonBoard(lesson.initialBoard, initialBoard);
  const [stepIndex, setStepIndex] = useState(initialMode === 'solution' ? lesson.steps.length - 1 : restored?.step || 0);
  const [completed, setCompleted] = useState(initialMode === 'solution' ? false : restored?.completed || false);
  const [mode, setMode] = useState<CanvasMode>(initialMode === 'solution' || restored?.completed ? 'explore' : 'guided');
  const [selectedTool, setSelectedTool] = useState<ToolType>(lesson.steps[stepIndex]?.tool || ToolType.SELECT);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isWheelZoomActive, setIsWheelZoomActive] = useState(false);
  const canvasRegionRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ x: 300, y: 250, k: 1 });

  const currentStep = lesson.steps[Math.min(stepIndex, lesson.steps.length - 1)];
  const stepComplete = currentStep.validate(board);

  const resetView = useCallback(() => {
    const element = canvasRegionRef.current;
    if (!element) return;
    const bounds = getBoardBounds(lesson.finalBoard, 60);
    const worldWidth = Math.max(1, bounds.maxX - bounds.minX);
    const worldHeight = Math.max(1, bounds.maxY - bounds.minY);
    const k = Math.max(0.1, Math.min(1.5, Math.min(element.clientWidth / worldWidth, element.clientHeight / worldHeight)));
    const centreX = (bounds.minX + bounds.maxX) / 2;
    const centreY = (bounds.minY + bounds.maxY) / 2;
    setView({
      x: element.clientWidth / 2 - centreX * k,
      y: element.clientHeight / 2 - centreY * k,
      k
    });
  }, [lesson]);

  useEffect(() => {
    const element = canvasRegionRef.current;
    if (!element) return;
    const observer = new ResizeObserver(resetView);
    observer.observe(element);
    resetView();
    return () => observer.disconnect();
  }, [resetView]);

  useEffect(() => {
    if (!isWheelZoomActive) return;
    const disableOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsWheelZoomActive(false);
    };
    document.addEventListener('keydown', disableOnEscape);
    return () => document.removeEventListener('keydown', disableOnEscape);
  }, [isWheelZoomActive]);

  useEffect(() => {
    if (mode === 'guided') {
      setSelectedTool(currentStep.tool);
      setSelectedIds([]);
    } else {
      setSelectedTool(ToolType.SELECT);
    }
  }, [currentStep, mode]);

  useEffect(() => {
    const timer = globalThis.setTimeout(() => {
      saveLessonProgress(lesson.slug, { board, step: stepIndex, completed });
    }, 200);
    return () => globalThis.clearTimeout(timer);
  }, [board, completed, lesson.slug, stepIndex]);

  const setPoints: React.Dispatch<React.SetStateAction<Record<string, Point>>> = action => {
    updateBoard(current => ({
      ...current,
      points: typeof action === 'function' ? action(current.points) : action
    }));
  };
  const setShapes: React.Dispatch<React.SetStateAction<GeometricShape[]>> = action => {
    updateBoard(current => ({
      ...current,
      shapes: typeof action === 'function' ? action(current.shapes) : action
    }));
  };
  const setTexts: React.Dispatch<React.SetStateAction<Record<string, TextLabel>>> = action => {
    updateBoard(current => ({
      ...current,
      texts: typeof action === 'function' ? action(current.texts) : action
    }));
  };

  const resetLesson = () => {
    replaceBoard(lesson.initialBoard);
    setStepIndex(0);
    setCompleted(false);
    setMode('guided');
    setSelectedIds([]);
    setIsChatOpen(false);
    setIsWheelZoomActive(false);
    resetView();
  };

  const showSolution = () => {
    replaceBoard(lesson.finalBoard);
    setStepIndex(lesson.steps.length - 1);
    setMode('explore');
    resetView();
  };

  const goNext = () => {
    if (!stepComplete) return;
    if (stepIndex === lesson.steps.length - 1) {
      setCompleted(true);
      setMode('explore');
    } else {
      setStepIndex(current => current + 1);
    }
  };

  const workspace = useMemo<Workspace>(() => ({
    id: `elements-${lesson.slug}`,
    name: `Elements · I.${lesson.number}`,
    createdAt: 0,
    ...board
  }), [board, lesson]);

  const close = () => {
    saveLessonProgress(lesson.slug, { board, step: stepIndex, completed });
    onClose();
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl" aria-label={`Interactive Proposition ${lesson.number}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex rounded-xl bg-slate-100 p-1" aria-label="Canvas mode">
          <button
            onClick={() => setMode('guided')}
            className={clsx(
              'min-h-9 rounded-lg px-3 text-xs font-semibold transition',
              mode === 'guided' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            )}
          >
            Guided
          </button>
          <button
            onClick={() => setMode('explore')}
            className={clsx(
              'min-h-9 rounded-lg px-3 text-xs font-semibold transition',
              mode === 'explore' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            )}
          >
            Explore
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button onClick={resetLesson} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100" title="Restart construction">
            <RotateCcw size={15} /> Restart
          </button>
          <button onClick={showSolution} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100" title="Explore the canonical completed construction">
            <Sparkles size={15} /> Solution
          </button>
          <button
            onClick={() => {
              saveLessonProgress(lesson.slug, { board, step: stepIndex, completed });
              onOpenStudio(board);
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            title="Open this board in Euclides Studio"
          >
            <ExternalLink size={15} /> Studio
          </button>
          <button onClick={close} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close interactive canvas">
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[310px_minmax(0,1fr)]">
        <aside className="border-b border-slate-200 bg-slate-50 p-5 lg:border-b-0 lg:border-r">
          {mode === 'guided' ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">
                  Step {stepIndex + 1} of {lesson.steps.length}
                </span>
                {completed && <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700"><Check size={14} /> Completed</span>}
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${((stepIndex + (stepComplete ? 1 : 0)) / lesson.steps.length) * 100}%` }} />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-slate-950">{currentStep.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{currentStep.instruction}</p>
              <p className="mt-4 inline-flex rounded-md border border-blue-100 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700">
                {currentStep.reference}
              </p>
              {currentStep.apply && (
                <button
                  onClick={() => updateBoard(currentStep.apply!)}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <BookOpenCheck size={17} /> {currentStep.actionLabel}
                </button>
              )}
              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  onClick={() => setStepIndex(current => Math.max(0, current - 1))}
                  disabled={stepIndex === 0}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-30"
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  onClick={goNext}
                  disabled={!stepComplete}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                >
                  {stepIndex === lesson.steps.length - 1 ? 'Finish' : 'Next'} <ArrowRight size={16} />
                </button>
              </div>
              {!stepComplete && <p className="mt-3 text-xs leading-5 text-slate-400">Complete the geometric action to enable the next step.</p>}
            </>
          ) : (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700">Free exploration</p>
              <h3 className="mt-4 font-serif text-2xl text-slate-950">
                {completed ? 'Construction complete' : 'Explore the figure'}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Move points, inspect the construction, or ask Euclid about the board. Your changes remain attached to this lesson.
              </p>
              {completed && <p className="mt-5 border-t border-slate-200 pt-4 font-serif text-sm uppercase tracking-[0.18em] text-slate-500">Q.E.F.</p>}
              <button
                onClick={() => setMode('guided')}
                className="mt-5 min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Return to the guide
              </button>
            </div>
          )}
          <button
            onClick={() => setIsChatOpen(true)}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-800"
          >
            <MessageSquare size={16} /> Ask Euclid
          </button>
          <button
            onClick={() => setIsWheelZoomActive(current => !current)}
            aria-pressed={isWheelZoomActive}
            className={clsx(
              'mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition',
              isWheelZoomActive
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            )}
          >
            <ZoomIn size={16} /> Wheel zoom {isWheelZoomActive ? 'on' : 'off'}
          </button>
          <p className="mt-2 text-center text-[11px] leading-4 text-slate-400">
            {isWheelZoomActive ? 'Scroll over the canvas to zoom. Press Esc to release.' : 'Normal scrolling always moves the page.'}
          </p>
        </aside>

        <div ref={canvasRegionRef} data-lesson-canvas={lesson.slug} className="relative h-[560px] min-w-0 bg-slate-50 sm:h-[620px] lg:h-[650px]">
          <Canvas
            tool={selectedTool}
            points={board.points}
            shapes={board.shapes}
            texts={board.texts}
            setPoints={setPoints}
            setShapes={setShapes}
            setTexts={setTexts}
            updateBoard={updateBoard}
            view={view}
            setView={setView}
            showGrid={showGrid}
            snapToGrid={snapToGrid}
            lang="en"
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
            showChrome={false}
            wheelZoomEnabled={isWheelZoomActive}
          />
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden rounded-lg border border-slate-200 bg-white/85 px-2.5 py-1.5 text-[11px] font-medium text-slate-500 md:block">
            {isWheelZoomActive ? 'Wheel zoom active · Esc to release' : 'Scroll: page · Zoom: buttons or Wheel zoom'}
          </div>
          <Toolbar
            selectedTool={selectedTool}
            onSelectTool={setSelectedTool}
            onClear={() => updateBoard({ points: {}, shapes: [], texts: {} })}
            onUndo={undo}
            onRedo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
            lang="en"
          />
          <div className="absolute bottom-24 right-3 z-20 flex flex-col gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg md:bottom-auto md:right-3 md:top-20">
            {[
              { label: snapToGrid ? 'Disable grid snap' : 'Enable grid snap', icon: Magnet, action: () => setSnapToGrid(value => !value), active: snapToGrid },
              { label: showGrid ? 'Hide grid' : 'Show grid', icon: Grid3X3, action: () => setShowGrid(value => !value), active: showGrid },
              { label: 'Zoom in', icon: ZoomIn, action: () => setView(current => ({ ...current, k: Math.min(50, current.k * 1.2) })), active: false },
              { label: 'Zoom out', icon: ZoomOut, action: () => setView(current => ({ ...current, k: Math.max(0.1, current.k / 1.2) })), active: false },
              { label: 'Fit construction', icon: Maximize, action: resetView, active: false }
            ].map(control => (
              <button
                key={control.label}
                onClick={control.action}
                title={control.label}
                aria-label={control.label}
                className={clsx(
                  'flex h-10 w-10 items-center justify-center rounded-lg transition',
                  control.active ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-100'
                )}
              >
                <control.icon size={18} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {isChatOpen && (
        <Suspense fallback={<div className="fixed bottom-6 right-6 z-30 h-24 w-80 rounded-2xl bg-white shadow-2xl" role="status" />}>
          <Chat
            activeWorkspace={workspace}
            updateBoard={updateBoard}
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            lang="en"
          />
        </Suspense>
      )}
    </section>
  );
};

export default LessonCanvas;
