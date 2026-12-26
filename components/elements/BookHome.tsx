import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Construction, BookOpen } from 'lucide-react';
import { BOOK_ONE_LESSONS } from '../../services/elements/bookOne';
import { loadLessonProgress } from '../../services/elements/progress';
import StaticBoard from './StaticBoard';
import ElementsLink from './ElementsLink';

interface BookHomeProps {
  navigate: (path: string) => void;
}

const BookHome: React.FC<BookHomeProps> = ({ navigate }) => (
  <main className="mx-auto w-full max-w-7xl px-5 pb-20 pt-12 sm:px-8 lg:px-10">
    <section className="grid items-end gap-8 border-b border-slate-200 pb-12 lg:grid-cols-[1.25fr_.75fr]">
      <div>
        <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
          <BookOpen size={16} /> Euclid's Elements
        </div>
        <h1 className="max-w-3xl font-serif text-5xl leading-[1.04] tracking-tight text-slate-950 sm:text-6xl">
          Book I
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
          Theory of angles, triangles, parallel lines, and parallelograms. Read the historical text,
          construct each figure, and explore why the demonstration follows.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4 lg:justify-self-end">
        {[
          ['23', 'Definitions', '/elements/book-i/definitions'],
          ['5', 'Postulates', '/elements/book-i/postulates'],
          ['5', 'Common Notions', '/elements/book-i/common-notions'],
          ['48', 'Propositions', '/elements/book-i#book-map-title']
        ].map(([value, label, path]) => (
          <ElementsLink
            key={label}
            to={path}
            navigate={navigate}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-5 shadow-sm transition hover:border-blue-300 hover:bg-blue-50"
          >
            <strong className="block font-serif text-3xl font-medium text-slate-900">{value}</strong>
            <span className="mt-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</span>
          </ElementsLink>
        ))}
      </div>
    </section>

    <section className="py-12" aria-labelledby="pilot-title">
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Interactive edition · Pilot</p>
          <h2 id="pilot-title" className="mt-2 font-serif text-3xl text-slate-950">The first three constructions</h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-slate-500">
          Each proposition opens with a lightweight diagram. The interactive canvas loads only when you choose to build.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {BOOK_ONE_LESSONS.map(lesson => {
          const progress = loadLessonProgress(lesson.slug, lesson.steps.length);
          return (
            <article
              key={lesson.slug}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-xl"
            >
              <div className="aspect-[4/3] border-b border-slate-100">
                <StaticBoard board={lesson.finalBoard} label={`Completed diagram for Proposition ${lesson.number}`} compact />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                    Proposition {lesson.number} · Problem
                  </span>
                  {progress?.completed ? (
                    <CheckCircle2 size={18} className="text-emerald-600" aria-label="Completed" />
                  ) : (
                    <Circle size={18} className="text-slate-300" aria-label="Not completed" />
                  )}
                </div>
                <h3 className="mt-3 font-serif text-2xl leading-7 text-slate-950">{lesson.title}</h3>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{lesson.statement}</p>
                <ElementsLink
                  to={`/elements/book-i/${lesson.slug}`}
                  navigate={navigate}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  {progress ? 'Continue lesson' : 'Read and construct'} <ArrowRight size={16} />
                </ElementsLink>
              </div>
            </article>
          );
        })}
      </div>
    </section>

    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8" aria-labelledby="book-map-title">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700"><Construction size={20} /></div>
        <div>
          <h2 id="book-map-title" className="font-serif text-2xl text-slate-950">The complete Book I map</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Propositions I–III form the first dependency chain: construct an equilateral triangle,
            use it to copy a length, then use that construction to cut off a segment.
          </p>
        </div>
      </div>
      <div className="mt-7 grid grid-cols-6 gap-2 sm:grid-cols-12" aria-label="Book I proposition map">
        {Array.from({ length: 48 }, (_, index) => index + 1).map(number => {
          const lesson = BOOK_ONE_LESSONS.find(item => item.number === number);
          const className = number <= 3
            ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
            : 'border-slate-200 bg-slate-50 text-slate-400';
          const content = number <= 3 ? (
            <ElementsLink
              key={number}
              to={`/elements/book-i/${lesson!.slug}`}
              navigate={navigate}
              className={`flex aspect-square items-center justify-center rounded-lg border text-xs font-semibold transition ${className}`}
              aria-label={`Proposition ${number}`}
            >
              {number}
            </ElementsLink>
          ) : (
            <span
              key={number}
              className={`flex aspect-square items-center justify-center rounded-lg border text-xs font-semibold ${className}`}
              title="Interactive lesson planned"
            >
              {number}
            </span>
          );
          return content;
        })}
      </div>
      <p className="mt-4 text-xs text-slate-400">Propositions IV–XLVIII are shown for reading structure; their interactive lessons are not yet available.</p>
    </section>
  </main>
);

export default BookHome;
