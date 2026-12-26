import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Compass, Play } from 'lucide-react';
import type { ElementLesson } from '../../services/elements/types';
import type { BoardState, Workspace } from '../../types';
import { generateId } from '../../utils/geometry';
import { storage } from '../../utils/storage';
import { getLesson } from '../../services/elements/bookOne';
import ElementsLink from './ElementsLink';
import StaticBoard from './StaticBoard';
import LinkedEuclidText from './EuclidText';

const LessonCanvas = lazy(() => import('./LessonCanvas'));

interface PropositionPageProps {
  lesson: ElementLesson;
  navigate: (path: string) => void;
}

const PropositionPage: React.FC<PropositionPageProps> = ({ lesson, navigate }) => {
  const [interactiveMode, setInteractiveMode] = useState<'guided' | 'solution' | null>(null);
  const nextLesson = getLesson(lesson.number + 1);
  const previousLesson = getLesson(lesson.number - 1);

  useEffect(() => {
    document.title = `Euclid I.${lesson.number} — ${lesson.title}`;
  }, [lesson]);

  const openInStudio = (board: BoardState) => {
    const workspace: Workspace = {
      id: generateId(),
      name: `Elements · Book I · Proposition ${lesson.number}`,
      createdAt: Date.now(),
      ...board
    };
    const saved = storage.load();
    storage.save([...(saved?.workspaces || []), workspace], workspace.id);
    navigate('/');
  };

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 pb-20 pt-8 sm:px-8 lg:px-10">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500" aria-label="Breadcrumb">
        <ElementsLink to="/elements/book-i" navigate={navigate} className="rounded-md py-1 hover:text-blue-700">Book I</ElementsLink>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-slate-800">Proposition {lesson.number}</span>
      </nav>

      <div className="mt-8 grid gap-10 xl:grid-cols-[minmax(0,1fr)_280px]">
        <article className="min-w-0">
          <header className="max-w-4xl border-b border-slate-200 pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
              Book I · Proposition {lesson.number} · Problem
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight text-slate-950 sm:text-5xl">
              {lesson.title}
            </h1>
            <blockquote className="mt-7 border-l-2 border-blue-600 pl-5 font-serif text-2xl leading-9 text-slate-800">
              <LinkedEuclidText text={lesson.statement} navigate={navigate} />
            </blockquote>
          </header>

          <section className="mt-10 grid gap-10 lg:grid-cols-2" aria-label="Historical text">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 lg:col-span-2">
              Historical text · Heath, 1908 · Main translation only
            </p>
            <div>
              <h2 className="flex items-center gap-2 font-serif text-2xl text-slate-950"><Compass size={20} className="text-blue-700" /> Solution</h2>
              <div className="mt-5 space-y-5 font-serif text-lg leading-8 text-slate-700">
                {lesson.solution.map(paragraph => <p key={paragraph}><LinkedEuclidText text={paragraph} navigate={navigate} /></p>)}
              </div>
            </div>
            <div>
              <h2 className="flex items-center gap-2 font-serif text-2xl text-slate-950"><BookOpen size={20} className="text-blue-700" /> Demonstration</h2>
              <div className="mt-5 space-y-5 font-serif text-lg leading-8 text-slate-700">
                {lesson.demonstration.map(paragraph => <p key={paragraph}><LinkedEuclidText text={paragraph} navigate={navigate} /></p>)}
              </div>
              <p className="mt-6 border-t border-slate-200 pt-4 font-serif text-sm uppercase tracking-[0.18em] text-slate-500">Q.E.F.</p>
            </div>
          </section>

          <section className="mt-12 border-t border-slate-200 pt-8" aria-labelledby="construction-title">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Modern interactive guide</p>
                <h2 id="construction-title" className="mt-2 font-serif text-3xl text-slate-950">
                  Now build it with Euclid
                </h2>
              </div>
              {!interactiveMode && <span className="hidden text-xs text-slate-400 sm:block">Static until activated</span>}
            </div>

            {!interactiveMode ? (
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="aspect-[16/10] max-h-[560px] min-h-[280px]">
                  <StaticBoard board={lesson.finalBoard} label={`Euclid Book I Proposition ${lesson.number} completed diagram`} />
                </div>
                <div className="flex flex-col gap-3 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <p className="max-w-md text-sm leading-6 text-slate-500">
                    Having followed the text, reproduce the construction step by step or explore its completed figure.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setInteractiveMode('guided')}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <Play size={16} /> Start construction
                    </button>
                    <button
                      onClick={() => setInteractiveMode('solution')}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Compass size={16} /> Explore figure
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Suspense fallback={
                <div className="flex h-[520px] items-center justify-center rounded-3xl border border-slate-200 bg-white text-sm text-slate-500" role="status">
                  Preparing the construction canvas…
                </div>
              }>
                <LessonCanvas
                  key={interactiveMode}
                  lesson={lesson}
                  initialMode={interactiveMode}
                  onClose={() => setInteractiveMode(null)}
                  onOpenStudio={openInStudio}
                  navigate={navigate}
                />
              </Suspense>
            )}
          </section>

          <nav className="mt-14 flex items-center justify-between border-t border-slate-200 pt-6" aria-label="Adjacent propositions">
            {previousLesson ? (
              <ElementsLink
                to={`/elements/book-i/${previousLesson.slug}`}
                navigate={navigate}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                <ArrowLeft size={16} /> Proposition {previousLesson.number}
              </ElementsLink>
            ) : <span />}
            {nextLesson && (
              <ElementsLink
                to={`/elements/book-i/${nextLesson.slug}`}
                navigate={navigate}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                Proposition {nextLesson.number} <ArrowRight size={16} />
              </ElementsLink>
            )}
          </nav>
        </article>

        <aside className="xl:sticky xl:top-24 xl:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Guided by the text</p>
            <ol className="mt-4 space-y-1">
              {lesson.steps.map((step, index) => (
                <li key={step.id} className="flex gap-3 rounded-lg px-2 py-2 text-sm leading-5 text-slate-600">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-500">
                    {index + 1}
                  </span>
                  <span>{step.title}<small className="mt-0.5 block text-[11px] text-slate-400"><LinkedEuclidText text={step.reference} navigate={navigate} /></small></span>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-4 rounded-2xl bg-blue-50 p-5 text-sm leading-6 text-blue-950">
            <strong className="font-semibold">A construction becomes a tool.</strong>
            <p className="mt-2 text-blue-800">
              Later propositions reuse earlier ones. In this edition, learned constructions can be applied without repeating every auxiliary step.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default PropositionPage;
