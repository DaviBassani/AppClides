export type FoundationKind = 'definition' | 'postulate' | 'axiom';

export interface FoundationEntry {
  id: string;
  kind: FoundationKind;
  number: number;
  numeral: string;
  text: string;
}

const entry = (kind: FoundationKind, number: number, numeral: string, text: string): FoundationEntry => ({
  id: `${kind}-${number}`,
  kind,
  number,
  numeral,
  text
});

const definition = (number: number, numeral: string, text: string) => entry('definition', number, numeral, text);
const postulate = (number: number, numeral: string, text: string) => entry('postulate', number, numeral, text);
const axiom = (number: number, numeral: string, text: string) => entry('axiom', number, numeral, text);

// John Casey, The First Six Books of the Elements of Euclid, 3rd ed. (1885).
// Primary text only; Casey's modern annotations and examination questions are omitted.
export const BOOK_ONE_DEFINITIONS: FoundationEntry[] = [
  definition(1, 'i', 'A point is that which has position but not dimensions.'),
  definition(2, 'ii', 'A line is length without breadth.'),
  definition(3, 'iii', 'The intersections of lines and their extremities are points.'),
  definition(4, 'iv', 'A line which lies evenly between its extreme points is called a straight or right line, such as AB.'),
  definition(5, 'v', 'A surface is that which has length and breadth.'),
  definition(6, 'vi', 'When a surface is such that the right line joining any two arbitrary points in it lies wholly in the surface, it is called a plane.'),
  definition(7, 'vii', 'Any combination of points, of lines, or of points and lines in a plane, is called a plane figure. If a figure be formed of points only it is called a stigmatic figure; and if of right lines only, a rectilineal figure.'),
  definition(8, 'viii', 'Points which lie on the same right line are called collinear points. A figure formed of collinear points is called a row of points.'),
  definition(9, 'ix', 'The inclination of two right lines extending out from one point in different directions is called a rectilineal angle.'),
  definition(10, 'x', 'The two lines are called the legs, and the point the vertex of the angle.'),
  definition(11, 'xi', 'A particular angle in a figure is denoted by three letters, as BAC, of which the middle one, A, is at the vertex, and the other two along the legs. The angle is then read BAC.'),
  definition(12, 'xii', 'The angle formed by joining two or more angles together is called their sum.'),
  definition(13, 'xiii', 'When the sum of two angles BAC, CAD is such that the legs BA, AD form one right line, they are called supplements of each other.'),
  definition(14, 'xiv', 'When one line stands on another, and makes the adjacent angles at both sides of itself equal, each of the angles is called a right angle, and the line which stands on the other is called a perpendicular to it.'),
  definition(15, 'xv', 'An acute angle is one which is less than a right angle.'),
  definition(16, 'xvi', 'An obtuse angle is one which is greater than a right angle.'),
  definition(17, 'xvii', 'When the sum of two angles is a right angle, each is called the complement of the other.'),
  definition(18, 'xviii', 'Three or more right lines passing through the same point are called concurrent lines.'),
  definition(19, 'xix', 'A system of more than three concurrent lines is called a pencil of lines. Each line of a pencil is called a ray, and the common point through which the rays pass is called the vertex.'),
  definition(20, 'xx', 'A triangle is a figure formed by three right lines joined end to end. The three lines are called its sides.'),
  definition(21, 'xxi', 'A triangle whose three sides are unequal is said to be scalene; a triangle having two sides equal, to be isosceles; and one having all its sides equal, to be equilateral.'),
  definition(22, 'xxii', 'A right-angled triangle is one that has one of its angles a right angle. The side which subtends the right angle is called the hypotenuse.'),
  definition(23, 'xxiii', 'An obtuse-angled triangle is one that has one of its angles obtuse.'),
  definition(24, 'xxiv', 'An acute-angled triangle is one that has its three angles acute.'),
  definition(25, 'xxv', 'An exterior angle of a triangle is one that is formed by any side and the continuation of another side.'),
  definition(26, 'xxvi', 'A rectilineal figure bounded by more than three right lines is usually called a polygon.'),
  definition(27, 'xxvii', 'A polygon is said to be convex when it has no re-entrant angle.'),
  definition(28, 'xxviii', 'A polygon of four sides is called a quadrilateral.'),
  definition(29, 'xxix', 'A quadrilateral whose four sides are equal is called a lozenge.'),
  definition(30, 'xxx', 'A lozenge which has a right angle is called a square.'),
  definition(31, 'xxxi', 'A polygon which has five sides is called a pentagon; one which has six sides, a hexagon, and so on.'),
  definition(32, 'xxxii', 'A circle is a plane figure formed by a curved line called the circumference, and is such that all right lines drawn from a certain point within the figure to the circumference are equal to one another. This point is called the centre.'),
  definition(33, 'xxxiii', 'A radius of a circle is any right line drawn from the centre to the circumference.'),
  definition(34, 'xxxiv', 'A diameter of a circle is a right line drawn through the centre and terminated both ways by the circumference.')
];

export const BOOK_ONE_POSTULATES: FoundationEntry[] = [
  postulate(1, 'i', 'A right line may be drawn from any one point to any other point.'),
  postulate(2, 'ii', 'A terminated right line may be produced to any length in a right line.'),
  postulate(3, 'iii', 'A circle may be described from any centre, and with any distance from that centre as radius.')
];

export const BOOK_ONE_AXIOMS: FoundationEntry[] = [
  axiom(1, 'i', 'Things which are equal to the same, or to equals, are equal to each other.'),
  axiom(2, 'ii', 'If equals be added to equals the sums will be equal.'),
  axiom(3, 'iii', 'If equals be taken from equals the remainders will be equal.'),
  axiom(4, 'iv', 'If equals be added to unequals the sums will be unequal.'),
  axiom(5, 'v', 'If equals be taken from unequals the remainders will be unequal.'),
  axiom(6, 'vi', 'The doubles of equal magnitudes are equal.'),
  axiom(7, 'vii', 'The halves of equal magnitudes are equal.'),
  axiom(8, 'viii', 'Magnitudes that can be made to coincide are equal.'),
  axiom(9, 'ix', 'The whole is greater than its part.'),
  axiom(10, 'x', 'Two right lines cannot enclose a space.'),
  axiom(11, 'xi', 'All right angles are equal to one another.'),
  axiom(12, 'xii', 'If two right lines meet a third line, so as to make the sum of the two interior angles on the same side less than two right angles, these lines being produced shall meet at some finite distance.')
];

export const BOOK_ONE_FOUNDATIONS = [
  ...BOOK_ONE_DEFINITIONS,
  ...BOOK_ONE_POSTULATES,
  ...BOOK_ONE_AXIOMS
];

export const FOUNDATION_COLLECTIONS = {
  definitions: BOOK_ONE_DEFINITIONS,
  postulates: BOOK_ONE_POSTULATES,
  axioms: BOOK_ONE_AXIOMS
} as const;

export type FoundationCollection = keyof typeof FOUNDATION_COLLECTIONS;
