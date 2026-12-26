import { describe, expect, it } from 'vitest';
import { parseBoardState } from '../collabProtocol';
import { BOOK_ONE_LESSONS } from './bookOne';
import { distanceBetween } from './lessonGeometry';

describe('Book I pilot lessons', () => {
  it('contains the first three problems in reading order', () => {
    expect(BOOK_ONE_LESSONS.map(lesson => lesson.number)).toEqual([1, 2, 3]);
    expect(BOOK_ONE_LESSONS.every(lesson => lesson.statement.length > 40)).toBe(true);
    expect(BOOK_ONE_LESSONS.every(lesson => lesson.solution.length > 0 && lesson.demonstration.length > 0)).toBe(true);
  });

  it.each(BOOK_ONE_LESSONS)('keeps proposition $number boards structurally valid', lesson => {
    expect(parseBoardState(lesson.initialBoard)).not.toBeNull();
    expect(parseBoardState(lesson.finalBoard)).not.toBeNull();
  });

  it.each(BOOK_ONE_LESSONS)('satisfies every guided step of proposition $number with its canonical construction', lesson => {
    for (const step of lesson.steps) {
      expect(step.validate(lesson.finalBoard), `${lesson.slug}/${step.id}`).toBe(true);
    }
  });

  it('constructs AL equal to BC in Proposition II', () => {
    const lesson = BOOK_ONE_LESSONS[1];
    const a = lesson.finalBoard.points['i2-a'];
    const b = lesson.finalBoard.points['i2-b'];
    const c = lesson.finalBoard.points['i2-c'];
    const l = lesson.finalBoard.points['i2-l'];
    expect(distanceBetween(a, l)).toBeCloseTo(distanceBetween(b, c), 8);
  });

  it('constructs AE equal to the lesser line in Proposition III', () => {
    const lesson = BOOK_ONE_LESSONS[2];
    const points = lesson.finalBoard.points;
    expect(distanceBetween(points['i3-a'], points['i3-e'])).toBeCloseTo(
      distanceBetween(points['i3-c1'], points['i3-c2']),
      8
    );
  });

  it('provides working learned-construction actions for II and III', () => {
    const second = BOOK_ONE_LESSONS[1];
    const third = BOOK_ONE_LESSONS[2];
    const withAb = {
      ...second.initialBoard,
      shapes: [...second.initialBoard.shapes, { id: 'ab', type: 'segment' as const, p1: 'i2-a', p2: 'i2-b' }]
    };
    const triangleStep = second.steps[1];
    expect(triangleStep.validate(triangleStep.apply!(withAb))).toBe(true);
    expect(third.steps[0].validate(third.steps[0].apply!(third.initialBoard))).toBe(true);
  });
});
