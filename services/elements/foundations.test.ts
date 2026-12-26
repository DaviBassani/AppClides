import { describe, expect, it } from 'vitest';
import { BOOK_ONE_LESSONS } from './bookOne';
import { BOOK_ONE_AXIOMS, BOOK_ONE_DEFINITIONS, BOOK_ONE_FOUNDATIONS, BOOK_ONE_POSTULATES } from './foundations';
import { resolveReference, splitTextReferences } from './references';

describe('Book I foundations', () => {
  it('uses Casey’s complete and internally consistent numbering', () => {
    expect(BOOK_ONE_DEFINITIONS).toHaveLength(34);
    expect(BOOK_ONE_POSTULATES).toHaveLength(3);
    expect(BOOK_ONE_AXIOMS).toHaveLength(12);
    expect(new Set(BOOK_ONE_FOUNDATIONS.map(entry => entry.id)).size).toBe(BOOK_ONE_FOUNDATIONS.length);
    expect(BOOK_ONE_FOUNDATIONS.every(entry => entry.text.length > 20)).toBe(true);
  });

  it('resolves foundation references to deep links and previews', () => {
    expect(resolveReference('Post. iii.')).toMatchObject({
      id: 'postulate-3',
      path: '/elements/book-i/postulates#postulate-3'
    });
    expect(resolveReference('Def. xxxii.')?.preview).toContain('A circle is a plane figure');
    expect(resolveReference('Axiom i.')?.id).toBe('axiom-1');
  });

  it('links available proposition citations', () => {
    expect(resolveReference('[i.]')?.path).toBe('/elements/book-i/proposition-1');
    expect(resolveReference('Proposition II')?.path).toBe('/elements/book-i/proposition-2');
  });

  it('resolves every citation used by the three pilot lessons', () => {
    const texts = BOOK_ONE_LESSONS.flatMap(lesson => [
      lesson.statement,
      ...lesson.solution,
      ...lesson.demonstration,
      ...lesson.steps.flatMap(step => [step.instruction, step.reference])
    ]);
    const references = texts.flatMap(text => splitTextReferences(text)).filter(part => part.reference);
    expect(references.length).toBeGreaterThan(20);
    expect(references.every(part => part.reference?.path && part.reference.preview)).toBe(true);
  });
});
