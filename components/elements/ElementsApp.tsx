import React, { lazy, Suspense, useEffect, useRef } from 'react';
import { BookOpen, Compass, ExternalLink } from 'lucide-react';
import { HEATH_SOURCE, getLesson } from '../../services/elements/bookOne';
import type { FoundationCollection } from '../../services/elements/foundations';
import { decodePathAnchor } from '../../utils/url';

const FoundationsPage = lazy(() => import('./FoundationsPage'));
import ElementsLink from './ElementsLink';
import BookHome from './BookHome';
import PropositionPage from './PropositionPage';

interface ElementsAppProps {
  path: string;
  navigate: (path: string) => void;
}

const ElementsApp: React.FC<ElementsAppProps> = ({ path, navigate }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const basePath = path.split('#')[0];
  const match = basePath.match(/^\/elements\/book-i\/proposition-(\d+)\/?$/);
  const foundationMatch = basePath.match(/^\/elements\/book-i\/(definitions|postulates|common-notions)\/?$/);
  const lesson = match ? getLesson(Number(match[1])) : undefined;
  const isPropositionPath = Boolean(match);

  useEffect(() => {
    const anchor = decodePathAnchor(path);
    if (anchor) {
      requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ block: 'center' }));
    } else {
      scrollRef.current?.scrollTo({ top: 0 });
    }
  }, [path]);

  return (
    <div ref={scrollRef} className="h-[100dvh] overflow-x-hidden overflow-y-auto overscroll-y-contain bg-[#f8fafc] text-slate-900 [touch-action:pan-y]">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1500px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <ElementsLink to="/elements/book-i" navigate={navigate} className="flex min-w-0 items-center gap-3 rounded-lg">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
              <Compass size={19} />
            </span>
            <span className="min-w-0">
              <strong className="block truncate font-serif text-lg font-semibold leading-5 text-slate-950">Euclides</strong>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">The Elements</span>
            </span>
          </ElementsLink>
          <nav className="flex items-center gap-1 sm:gap-3" aria-label="Product sections">
            <ElementsLink to="/elements/book-i" navigate={navigate} className="hidden min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:inline-flex">
              <BookOpen size={16} /> Book I
            </ElementsLink>
            <ElementsLink to="/" navigate={navigate} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-blue-700 hover:bg-blue-50">
              Studio <ExternalLink size={14} />
            </ElementsLink>
          </nav>
        </div>
      </header>

      {lesson ? (
        <PropositionPage key={lesson.slug} lesson={lesson} navigate={navigate} />
      ) : foundationMatch ? (
        <Suspense fallback={<div className="mx-auto max-w-3xl px-6 py-24 text-sm text-slate-500" role="status">Opening Book I…</div>}>
          <FoundationsPage collection={foundationMatch[1] as FoundationCollection} navigate={navigate} path={path} />
        </Suspense>
      ) : isPropositionPath ? (
        <main className="mx-auto max-w-2xl px-6 py-24 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Book I</p>
          <h1 className="mt-4 font-serif text-4xl text-slate-950">This interactive lesson is not available yet.</h1>
          <p className="mt-5 leading-7 text-slate-600">The pilot currently contains Propositions I, II and III. The remaining propositions appear in the book map for orientation.</p>
          <ElementsLink to="/elements/book-i" navigate={navigate} className="mt-8 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
            Return to Book I
          </ElementsLink>
        </main>
      ) : (
        <BookHome navigate={navigate} />
      )}

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-6 py-7 text-xs leading-5 text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <em>{HEATH_SOURCE.title}</em>, trans. {HEATH_SOURCE.editor} ({HEATH_SOURCE.edition}).
          </p>
          <a href={HEATH_SOURCE.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-900">
            {HEATH_SOURCE.transcription} <ExternalLink size={12} />
          </a>
        </div>
      </footer>
    </div>
  );
};

export default ElementsApp;
