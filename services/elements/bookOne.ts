import { ToolType } from '../../types';
import type { BoardState, GeometricShape, Point, TextLabel } from '../../types';
import { distanceBetween, equilateralPoint, hasShape, pointAlong, pointAt } from './lessonGeometry';
import type { ElementLesson } from './types';

export const CASEY_SOURCE = {
  title: 'The First Six Books of the Elements of Euclid',
  editor: 'John Casey',
  edition: 'Third edition, 1885',
  transcription: 'Project Gutenberg eBook #21076',
  url: 'https://www.gutenberg.org/ebooks/21076',
  rights: 'Public domain in the USA. Historical text normalized only for web typography.'
} as const;

const GIVEN = '#3b82f6';
const CONSTRUCTION = '#22c55e';

const point = (id: string, x: number, y: number, label: string, color = GIVEN): Point =>
  ({ id, x, y, label, color });

const shape = (
  id: string,
  type: GeometricShape['type'],
  p1: string,
  p2: string,
  color = CONSTRUCTION
): GeometricShape => ({ id, type, p1, p2, color });

const board = (points: Point[], shapes: GeometricShape[], texts: Record<string, TextLabel> = {}): BoardState => ({
  points: Object.fromEntries(points.map(item => [item.id, item])),
  shapes,
  texts
});

const merge = (current: BoardState, points: Point[], shapes: GeometricShape[]): BoardState => ({
  points: { ...current.points, ...Object.fromEntries(points.map(item => [item.id, item])) },
  shapes: [...current.shapes, ...shapes],
  texts: current.texts
});

// Book I, Proposition 1
const p1A = point('i1-a', -140, 0, 'A');
const p1B = point('i1-b', 140, 0, 'B');
const p1CPosition = equilateralPoint(p1A, p1B);
const p1C = point('i1-c', p1CPosition.x, p1CPosition.y, 'C', CONSTRUCTION);
const p1Given = shape('i1-given-ab', 'segment', p1A.id, p1B.id, GIVEN);
const p1Circles = [
  shape('i1-circle-a', 'circle', p1A.id, p1B.id),
  shape('i1-circle-b', 'circle', p1B.id, p1A.id)
];
const p1Sides = [
  shape('i1-side-ca', 'segment', p1C.id, p1A.id),
  shape('i1-side-cb', 'segment', p1C.id, p1B.id)
];

// Book I, Proposition 2
const p2A = point('i2-a', -100, 40, 'A');
const p2B = point('i2-b', 40, 120, 'B');
const p2C = point('i2-c', 200, 120, 'C');
const p2DPosition = equilateralPoint(p2A, p2B);
const p2D = point('i2-d', p2DPosition.x, p2DPosition.y, 'D', CONSTRUCTION);
const p2EPosition = pointAlong(p2D, p2B, distanceBetween(p2D, p2B) + distanceBetween(p2B, p2C));
const p2E = point('i2-e', p2EPosition.x, p2EPosition.y, 'E', CONSTRUCTION);
const p2FPosition = pointAlong(p2D, p2A, distanceBetween(p2D, p2E));
const p2F = point('i2-f', p2FPosition.x, p2FPosition.y, 'F', CONSTRUCTION);
const p2Given = shape('i2-given-bc', 'segment', p2B.id, p2C.id, GIVEN);
const p2TriangleShapes = [
  shape('i2-circle-a', 'circle', p2A.id, p2B.id),
  shape('i2-circle-b', 'circle', p2B.id, p2A.id),
  shape('i2-side-da', 'segment', p2D.id, p2A.id),
  shape('i2-side-db', 'segment', p2D.id, p2B.id)
];

const applyPropositionOne = (current: BoardState) => merge(current, [p2D], p2TriangleShapes);

// Book I, Proposition 3. The lesser given line is called C in Casey's text;
// its endpoints intentionally remain unlabelled and the line carries one label.
const p3A = point('i3-a', -180, 0, 'A');
const p3B = point('i3-b', 180, 0, 'B');
const p3C1 = point('i3-c1', -80, 160, '');
const p3C2 = point('i3-c2', 40, 160, '');
const p3D = point('i3-d', -180, -120, 'D', CONSTRUCTION);
const p3E = point('i3-e', -60, 0, 'E', CONSTRUCTION);
const p3GivenShapes = [
  shape('i3-given-ab', 'segment', p3A.id, p3B.id, GIVEN),
  shape('i3-given-c', 'segment', p3C1.id, p3C2.id, GIVEN)
];
const p3AD = shape('i3-ad', 'segment', p3A.id, p3D.id);
const applyPropositionTwo = (current: BoardState) => merge(current, [p3D], [p3AD]);

export const BOOK_ONE_LESSONS: ElementLesson[] = [
  {
    number: 1,
    slug: 'proposition-1',
    title: 'Construct an equilateral triangle',
    statement: 'On a given finite right line (AB) to construct an equilateral triangle.',
    solution: [
      'With A as centre, and AB as radius, describe the circle BCD (Post. iii.). With B as centre, and BA as radius, describe the circle ACE, cutting the former circle in C. Join CA, CB (Post. i.). Then ABC is the equilateral triangle required.'
    ],
    demonstration: [
      'Because A is the centre of the circle BCD, AC is equal to AB (Def. xxxii.). Again, because B is the centre of the circle ACE, BC is equal to BA.',
      'But things which are equal to the same are equal to one another (Axiom i.); therefore AC is equal to BC; therefore the three lines AB, BC, CA are equal to one another.',
      'Hence the triangle ABC is equilateral (Def. xxi.); and it is described on the given line AB, which was required to be done.'
    ],
    initialBoard: board([p1A, p1B], [p1Given]),
    finalBoard: board([p1A, p1B, p1C], [p1Given, ...p1Circles, ...p1Sides]),
    steps: [
      {
        id: 'i1-circle-a', title: 'The first circle', tool: ToolType.CIRCLE,
        instruction: 'Select the Circle tool. Drag from A to B to describe the circle with centre A and radius AB.',
        reference: 'Postulate iii',
        validate: current => hasShape(current, 'circle', p1A, p1B, true)
      },
      {
        id: 'i1-circle-b', title: 'The mirrored circle', tool: ToolType.CIRCLE,
        instruction: 'Now drag from B to A. The two circles have equal radii and meet at two possible choices for C.',
        reference: 'Postulate iii',
        validate: current => hasShape(current, 'circle', p1B, p1A, true)
      },
      {
        id: 'i1-point-c', title: 'Mark their intersection', tool: ToolType.POINT,
        instruction: 'Select Point and click the upper intersection of the circles. The canvas will snap to the exact point.',
        reference: 'Definition xxxii',
        validate: current => pointAt(current, p1CPosition) !== null
      },
      {
        id: 'i1-join-ca', title: 'Join C to A', tool: ToolType.SEGMENT,
        instruction: 'Use the Segment tool to join the new point C to A.',
        reference: 'Postulate i',
        validate: current => hasShape(current, 'segment', p1CPosition, p1A)
      },
      {
        id: 'i1-join-cb', title: 'Complete the triangle', tool: ToolType.SEGMENT,
        instruction: 'Join C to B. AC, AB and BC are now equal by the definition of the circles and Axiom i.',
        reference: 'Axiom i · Definition xxi',
        validate: current => hasShape(current, 'segment', p1CPosition, p1B)
      }
    ]
  },
  {
    number: 2,
    slug: 'proposition-2',
    title: 'Copy a length to a given point',
    statement: 'From a given point (A) to draw a right line equal to a given finite right line (BC).',
    solution: [
      'Join AB (Post. i.); on AB describe the equilateral triangle ABD [i.]. With B as centre, and BC as radius, describe the circle ECH (Post iii.). Produce DB to meet the circle ECH in E (Post. ii.). With D as centre, and DE as radius, describe the circle EFG (Post. iii.). Produce DA to meet this circle in F. AF is equal to BC.'
    ],
    demonstration: [
      'Because D is the centre of the circle EFG, DF is equal to DE (Def. xxxii.). And because DAB is an equilateral triangle, DA is equal to DB (Def. xxi.).',
      'Taking the latter from the former, the remainder AF is equal to the remainder BE (Axiom iii.). Again, because B is the centre of the circle ECH, BC is equal to BE.',
      'Things which are equal to the same thing are equal to one another (Axiom i.). Hence AF is equal to BC. Therefore from the given point A the line AF has been drawn equal to BC.'
    ],
    initialBoard: board([p2A, p2B, p2C], [p2Given]),
    finalBoard: board(
      [p2A, p2B, p2C, p2D, p2E, p2F],
      [
        p2Given,
        shape('i2-ab', 'segment', p2A.id, p2B.id),
        ...p2TriangleShapes,
        shape('i2-line-db', 'line', p2D.id, p2B.id),
        shape('i2-circle-bc', 'circle', p2B.id, p2C.id),
        shape('i2-circle-de', 'circle', p2D.id, p2E.id),
        shape('i2-line-da', 'line', p2D.id, p2A.id),
        shape('i2-af', 'segment', p2A.id, p2F.id)
      ]
    ),
    steps: [
      {
        id: 'i2-join-ab', title: 'Join the given point', tool: ToolType.SEGMENT,
        instruction: 'Join A to B with a segment. This is the base on which the next construction depends.',
        reference: 'Postulate i',
        validate: current => hasShape(current, 'segment', p2A, p2B)
      },
      {
        id: 'i2-triangle', title: 'Build triangle ABD', tool: ToolType.CIRCLE,
        instruction: 'Construct an equilateral triangle on AB, choosing D above AB. You may repeat Proposition I with the tools or apply it as a learned construction.',
        reference: 'Proposition I',
        actionLabel: 'Apply Proposition I',
        apply: applyPropositionOne,
        validate: current => pointAt(current, p2DPosition) !== null &&
          hasShape(current, 'segment', p2DPosition, p2A) && hasShape(current, 'segment', p2DPosition, p2B)
      },
      {
        id: 'i2-produce-db', title: 'Produce DB', tool: ToolType.LINE,
        instruction: 'Use the Line tool through D and B. This represents DB produced until it meets the next circle at E.',
        reference: 'Postulate ii',
        validate: current => hasShape(current, 'line', p2DPosition, p2B)
      },
      {
        id: 'i2-circle-bc', title: 'Transfer BC to a circle', tool: ToolType.CIRCLE,
        instruction: 'Describe the circle with centre B and radius BC.',
        reference: 'Postulate iii',
        validate: current => hasShape(current, 'circle', p2B, p2C, true)
      },
      {
        id: 'i2-point-e', title: 'Mark E', tool: ToolType.POINT,
        instruction: 'Mark the intersection beyond B, on the ray from D through B. Then BE equals BC.',
        reference: 'Definition xxxii',
        validate: current => pointAt(current, p2EPosition) !== null
      },
      {
        id: 'i2-circle-de', title: 'Describe circle EFG', tool: ToolType.CIRCLE,
        instruction: 'Describe the circle with centre D and radius DE.',
        reference: 'Postulate iii',
        validate: current => hasShape(current, 'circle', p2DPosition, p2EPosition, true)
      },
      {
        id: 'i2-produce-da', title: 'Produce DA', tool: ToolType.LINE,
        instruction: 'Draw the line through D and A so that it meets the new circle beyond A at F.',
        reference: 'Postulate ii',
        validate: current => hasShape(current, 'line', p2DPosition, p2A)
      },
      {
        id: 'i2-point-f', title: 'Mark F', tool: ToolType.POINT,
        instruction: 'Mark the intersection beyond A. Since DF equals DE and DA equals DB, the remainders AF and BE are equal.',
        reference: 'Axiom iii',
        validate: current => pointAt(current, p2FPosition) !== null
      },
      {
        id: 'i2-af', title: 'Show the copied length', tool: ToolType.SEGMENT,
        instruction: 'Join A to F as a segment. AF is equal to BC, completing the required construction.',
        reference: 'Axiom i · Q.E.F.',
        validate: current => hasShape(current, 'segment', p2A, p2FPosition)
      }
    ]
  },
  {
    number: 3,
    slug: 'proposition-3',
    title: 'Cut off a segment equal to a lesser line',
    statement: 'From the greater (AB) of two given right lines to cut off a part equal to (C) the less.',
    solution: [
      'From A, one of the extremities of AB, draw the right line AD equal to C [ii.]; and with A as centre, and AD as radius, describe the circle EDF (Post. iii.) cutting AB in E. AE shall be equal to C.'
    ],
    demonstration: [
      'Because A is the centre of the circle EDF, AE is equal to AD (Def. xxxii.), and C is equal to AD (const.).',
      'Things which are equal to the same are equal to one another (Axiom i.); therefore AE is equal to C. Wherefore from AB, the greater of the two given lines, a part, AE, has been cut off equal to C, the less.'
    ],
    initialBoard: board(
      [p3A, p3B, p3C1, p3C2],
      p3GivenShapes,
      { 'i3-label-c': { id: 'i3-label-c', x: -30, y: 195, content: 'C', color: GIVEN } }
    ),
    finalBoard: board(
      [p3A, p3B, p3C1, p3C2, p3D, p3E],
      [...p3GivenShapes, p3AD, shape('i3-circle-ad', 'circle', p3A.id, p3D.id)],
      { 'i3-label-c': { id: 'i3-label-c', x: -30, y: 195, content: 'C', color: GIVEN } }
    ),
    steps: [
      {
        id: 'i3-copy-c', title: 'Copy the lesser length', tool: ToolType.SEGMENT,
        instruction: 'From A, draw AD equal to the given line C. Proposition II is now available as a learned construction.',
        reference: 'Proposition II',
        actionLabel: 'Apply Proposition II',
        apply: applyPropositionTwo,
        validate: current => pointAt(current, p3D) !== null && hasShape(current, 'segment', p3A, p3D)
      },
      {
        id: 'i3-circle', title: 'Describe circle EDF', tool: ToolType.CIRCLE,
        instruction: 'Describe the circle with centre A and radius AD. Its intersection with AB determines the required segment.',
        reference: 'Postulate iii',
        validate: current => hasShape(current, 'circle', p3A, p3D, true)
      },
      {
        id: 'i3-point-e', title: 'Mark E on AB', tool: ToolType.POINT,
        instruction: 'Mark the intersection to the right of A. AE equals AD, and AD equals C; therefore AE equals C.',
        reference: 'Axiom i · Q.E.F.',
        validate: current => pointAt(current, p3E) !== null
      }
    ]
  }
];

export const getLesson = (number: number) => BOOK_ONE_LESSONS.find(lesson => lesson.number === number);
