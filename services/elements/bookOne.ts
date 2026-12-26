import { ToolType } from '../../types';
import type { BoardState, GeometricShape, Point, TextLabel } from '../../types';
import { distanceBetween, equilateralPoint, hasShape, pointAlong, pointAt } from './lessonGeometry';
import type { ElementLesson } from './types';

export const HEATH_SOURCE = {
  title: 'The Thirteen Books of Euclid’s Elements',
  editor: 'Thomas L. Heath',
  edition: 'Volume I, 1908',
  transcription: 'Internet Archive scan of Heath’s translation',
  url: 'https://archive.org/details/EuclidsElementsBooksIIIVolume1Heath',
  rights: 'Public-domain 1908 translation. Main text only; no editorial commentary.'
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
const p2GPosition = pointAlong(p2D, p2B, distanceBetween(p2D, p2B) + distanceBetween(p2B, p2C));
const p2G = point('i2-g', p2GPosition.x, p2GPosition.y, 'G', CONSTRUCTION);
const p2LPosition = pointAlong(p2D, p2A, distanceBetween(p2D, p2G));
const p2L = point('i2-l', p2LPosition.x, p2LPosition.y, 'L', CONSTRUCTION);
// Heath names the produced lines AE and BF before introducing G and L.
const p2EPosition = pointAlong(p2D, p2B, distanceBetween(p2D, p2B) + distanceBetween(p2B, p2C) / 2);
const p2FPosition = pointAlong(p2D, p2A, distanceBetween(p2D, p2A) + distanceBetween(p2B, p2C) / 2);
const p2E = point('i2-e', p2EPosition.x, p2EPosition.y, 'E', CONSTRUCTION);
const p2F = point('i2-f', p2FPosition.x, p2FPosition.y, 'F', CONSTRUCTION);
const p2Given = shape('i2-given-bc', 'segment', p2B.id, p2C.id, GIVEN);
const p2TriangleShapes = [
  shape('i2-circle-a', 'circle', p2A.id, p2B.id),
  shape('i2-circle-b', 'circle', p2B.id, p2A.id),
  shape('i2-side-da', 'segment', p2D.id, p2A.id),
  shape('i2-side-db', 'segment', p2D.id, p2B.id)
];

const applyPropositionOne = (current: BoardState) => merge(current, [p2D], p2TriangleShapes);

// Book I, Proposition 3. The lesser given line is called C in Heath's text;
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
    statement: 'On a given finite straight line to construct an equilateral triangle.',
    solution: [
      'Let AB be the given finite straight line. Thus it is required to construct an equilateral triangle on the straight line AB.',
      'With centre A and distance AB let the circle BCD be described; [Post. 3] again, with centre B and distance BA let the circle ACE be described; [Post. 3] and from the point C, in which the circles cut one another, to the points A, B let the straight lines CA, CB be joined. [Post. 1]'
    ],
    demonstration: [
      'Now, since the point A is the centre of the circle CDB, AC is equal to AB. [Def. 15] Again, since the point B is the centre of the circle CAE, BC is equal to BA. [Def. 15]',
      'But CA was also proved equal to AB; therefore each of the straight lines CA, CB is equal to AB. And things which are equal to the same thing are also equal to one another; [C.N. 1] therefore CA is also equal to CB.',
      'Therefore the three straight lines CA, AB, BC are equal to one another. Therefore the triangle ABC is equilateral; and it has been constructed on the given finite straight line AB. Q.E.F.'
    ],
    initialBoard: board([p1A, p1B], [p1Given]),
    finalBoard: board([p1A, p1B, p1C], [p1Given, ...p1Circles, ...p1Sides]),
    steps: [
      {
        id: 'i1-circle-a', title: 'The first circle', tool: ToolType.CIRCLE,
        instruction: 'Select the Circle tool. Drag from A to B to describe the circle with centre A and radius AB.',
        reference: 'Post. 3',
        validate: current => hasShape(current, 'circle', p1A, p1B, true)
      },
      {
        id: 'i1-circle-b', title: 'The mirrored circle', tool: ToolType.CIRCLE,
        instruction: 'Now drag from B to A. The two circles have equal radii and meet at two possible choices for C.',
        reference: 'Post. 3',
        validate: current => hasShape(current, 'circle', p1B, p1A, true)
      },
      {
        id: 'i1-point-c', title: 'Mark their intersection', tool: ToolType.POINT,
        instruction: 'Select Point and click the upper intersection of the circles. The canvas will snap to the exact point.',
        reference: 'Def. 15',
        validate: current => pointAt(current, p1CPosition) !== null
      },
      {
        id: 'i1-join-ca', title: 'Join C to A', tool: ToolType.SEGMENT,
        instruction: 'Use the Segment tool to join the new point C to A.',
        reference: 'Post. 1',
        validate: current => hasShape(current, 'segment', p1CPosition, p1A)
      },
      {
        id: 'i1-join-cb', title: 'Complete the triangle', tool: ToolType.SEGMENT,
        instruction: 'Join C to B. AC, AB and BC are now equal by the definition of the circles and Common Notion 1.',
        reference: 'C.N. 1 · Def. 20',
        validate: current => hasShape(current, 'segment', p1CPosition, p1B)
      }
    ]
  },
  {
    number: 2,
    slug: 'proposition-2',
    title: 'Copy a length to a given point',
    statement: 'To place at a given point (as an extremity) a straight line equal to a given straight line.',
    solution: [
      'Let A be the given point, and BC the given straight line. Thus it is required to place at the point A (as an extremity) a straight line equal to the given straight line BC.',
      'From the point A to the point B let the straight line AB be joined; [Post. 1] and on it let the equilateral triangle DAB be constructed. [I.1] Let the straight lines AE, BF be produced in a straight line with DA, DB; [Post. 2] with centre B and distance BC let the circle CGH be described; [Post. 3] and again, with centre D and distance DG let the circle GKL be described. [Post. 3]'
    ],
    demonstration: [
      'Then, since the point B is the centre of the circle CGH, BC is equal to BG. Again, since the point D is the centre of the circle GKL, DL is equal to DG.',
      'And in these DA is equal to DB; therefore the remainder AL is equal to the remainder BG. [C.N. 3] But BC was also proved equal to BG; therefore each of the straight lines AL, BC is equal to BG.',
      'And things which are equal to the same thing are also equal to one another; [C.N. 1] therefore AL is also equal to BC. Therefore at the given point A the straight line AL is placed equal to the given straight line BC. Q.E.F.'
    ],
    initialBoard: board([p2A, p2B, p2C], [p2Given]),
    finalBoard: board(
      [p2A, p2B, p2C, p2D, p2E, p2F, p2G, p2L],
      [
        p2Given,
        shape('i2-ab', 'segment', p2A.id, p2B.id),
        ...p2TriangleShapes,
        shape('i2-line-db', 'line', p2D.id, p2B.id),
        shape('i2-circle-bc', 'circle', p2B.id, p2C.id),
        shape('i2-circle-dg', 'circle', p2D.id, p2G.id),
        shape('i2-line-da', 'line', p2D.id, p2A.id),
        shape('i2-al', 'segment', p2A.id, p2L.id)
      ]
    ),
    steps: [
      {
        id: 'i2-join-ab', title: 'Join the given point', tool: ToolType.SEGMENT,
        instruction: 'Join A to B with a segment. This is the base on which the next construction depends.',
        reference: 'Post. 1',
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
        instruction: 'Use the Line tool through D and B. This represents DB produced until it meets the next circle at G.',
        reference: 'Post. 2',
        validate: current => hasShape(current, 'line', p2DPosition, p2B)
      },
      {
        id: 'i2-circle-bc', title: 'Transfer BC to a circle', tool: ToolType.CIRCLE,
        instruction: 'Describe the circle with centre B and radius BC.',
        reference: 'Post. 3',
        validate: current => hasShape(current, 'circle', p2B, p2C, true)
      },
      {
        id: 'i2-point-g', title: 'Mark G', tool: ToolType.POINT,
        instruction: 'Mark the intersection beyond B, on the ray from D through B. Then BG equals BC.',
        reference: 'Def. 15',
        validate: current => pointAt(current, p2GPosition) !== null
      },
      {
        id: 'i2-circle-dg', title: 'Describe circle GKL', tool: ToolType.CIRCLE,
        instruction: 'Describe the circle with centre D and radius DG.',
        reference: 'Post. 3',
        validate: current => hasShape(current, 'circle', p2DPosition, p2GPosition, true)
      },
      {
        id: 'i2-produce-da', title: 'Produce DA', tool: ToolType.LINE,
        instruction: 'Draw the line through D and A so that it meets the new circle beyond A at L.',
        reference: 'Post. 2',
        validate: current => hasShape(current, 'line', p2DPosition, p2A)
      },
      {
        id: 'i2-point-l', title: 'Mark L', tool: ToolType.POINT,
        instruction: 'Mark the intersection beyond A. Since DL equals DG and DA equals DB, the remainders AL and BG are equal.',
        reference: 'C.N. 3',
        validate: current => pointAt(current, p2LPosition) !== null
      },
      {
        id: 'i2-al', title: 'Show the copied length', tool: ToolType.SEGMENT,
        instruction: 'Join A to L as a segment. AL is equal to BC, completing the required construction.',
        reference: 'C.N. 1',
        validate: current => hasShape(current, 'segment', p2A, p2LPosition)
      }
    ]
  },
  {
    number: 3,
    slug: 'proposition-3',
    title: 'Cut off a segment equal to a lesser line',
    statement: 'Given two unequal straight lines, to cut off from the greater a straight line equal to the less.',
    solution: [
      'Let AB, C be the two given unequal straight lines, and let AB be the greater of them. Thus it is required to cut off from AB the greater a straight line equal to C the less.',
      'At the point A let AD be placed equal to the straight line C; [I.2] and with centre A and distance AD let the circle DEF be described. [Post. 3]'
    ],
    demonstration: [
      'Now, since the point A is the centre of the circle DEF, AE is equal to AD. [Def. 15] But C is also equal to AD.',
      'Therefore each of the straight lines AE, C is equal to AD; so that AE is also equal to C. [C.N. 1]',
      'Therefore, given the two straight lines AB, C, from AB the greater AE has been cut off equal to C the less. Q.E.F.'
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
        reference: 'Post. 3',
        validate: current => hasShape(current, 'circle', p3A, p3D, true)
      },
      {
        id: 'i3-point-e', title: 'Mark E on AB', tool: ToolType.POINT,
        instruction: 'Mark the intersection to the right of A. AE equals AD, and AD equals C; therefore AE equals C.',
        reference: 'C.N. 1',
        validate: current => pointAt(current, p3E) !== null
      }
    ]
  }
];

export const getLesson = (number: number) => BOOK_ONE_LESSONS.find(lesson => lesson.number === number);
