import React, { useEffect } from 'react';
import { BookMarked, Link2 } from 'lucide-react';
import { FOUNDATION_COLLECTIONS, type FoundationCollection } from '../../services/elements/foundations';
import ElementsLink from './ElementsLink';

interface FoundationsPageProps {
  collection: FoundationCollection;
  navigate: (path: string) => void;
  path: string;
}

const CONTENT = {
  definitions: {
    title: 'Definitions',
    eyebrow: 'Historical text · Heath, 1908',
    description: 'The 23 definitions of Book I, presented from Heath’s main translation without his introduction, notes, or commentary.'
  },
  postulates: {
    title: 'Postulates',
    eyebrow: 'Historical text · Heath, 1908',
    description: 'The 5 postulates of Book I, presented from Heath’s main translation without his introduction, notes, or commentary.'
  },
  'common-notions': {
    title: 'Common Notions',
    eyebrow: 'Historical text · Heath, 1908',
    description: 'The 5 common notions of Book I, presented from Heath’s main translation without his introduction, notes, or commentary.'
  }
} as const;

const FoundationsPage: React.FC<FoundationsPageProps> = ({ collection, navigate, path }) => {
  const content = CONTENT[collection];
  const entries = FOUNDATION_COLLECTIONS[collection];
  const activeAnchor = path.includes('#') ? decodeURIComponent(path.split('#')[1]) : null;

  useEffect(() => {
    document.title = `Euclid Book I — ${content.title}`;
  }, [content.title]);

  useEffect(() => {
    if (!path.includes('#')) return;
    const id = decodeURIComponent(path.split('#')[1]);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'center' }));
  }, [path]);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-20 pt-8 sm:px-8 lg:px-10">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500" aria-label="Breadcrumb">
        <ElementsLink to="/elements/book-i" navigate={navigate} className="rounded-md py-1 hover:text-blue-700">Book I</ElementsLink>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-slate-800">{content.title}</span>
      </nav>

      <header className="mt-10 max-w-3xl border-b border-slate-200 pb-9">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
          <BookMarked size={16} /> {content.eyebrow}
        </p>
        <h1 className="mt-4 font-serif text-5xl tracking-tight text-slate-950">{content.title}</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">{content.description}</p>
        <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-400">
          {entries.length} entries · Heath’s numbering
        </p>
      </header>

      <nav className="my-8 flex flex-wrap gap-2" aria-label="Book I foundations">
        {(Object.keys(CONTENT) as FoundationCollection[]).map(item => (
          <ElementsLink
            key={item}
            to={`/elements/book-i/${item}`}
            navigate={navigate}
            aria-current={item === collection ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-semibold transition ${
              item === collection
                ? 'bg-blue-700 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {CONTENT[item].title}
          </ElementsLink>
        ))}
      </nav>

      <div className="grid gap-4 md:grid-cols-2">
        {entries.map(entry => (
          <article
            key={entry.id}
            id={entry.id}
            className={`scroll-mt-24 rounded-2xl border p-5 shadow-sm transition sm:p-6 ${
              entry.id === activeAnchor
                ? 'border-blue-400 bg-blue-50 shadow-md'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                {content.title.slice(0, -1)} {entry.numeral.toUpperCase()}
              </p>
              <ElementsLink
                to={`/elements/book-i/${collection}#${entry.id}`}
                navigate={navigate}
                aria-label={`Link to ${content.title.slice(0, -1)} ${entry.numeral}`}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-700"
              >
                <Link2 size={14} />
              </ElementsLink>
            </div>
            <p className="mt-4 font-serif text-lg leading-8 text-slate-700">{entry.text}</p>
          </article>
        ))}
      </div>
    </main>
  );
};

export default FoundationsPage;
