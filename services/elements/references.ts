import { BOOK_ONE_LESSONS } from './bookOne';
import { BOOK_ONE_FOUNDATIONS, type FoundationKind } from './foundations';

export interface ResolvedReference {
  id: string;
  title: string;
  preview: string;
  path: string;
}

const ROMAN_VALUES: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };

export const romanToNumber = (value: string): number | null => {
  const roman = value.toLowerCase();
  if (!/^[ivxlcdm]+$/.test(roman)) return null;
  let total = 0;
  for (let index = 0; index < roman.length; index++) {
    const current = ROMAN_VALUES[roman[index]];
    const next = ROMAN_VALUES[roman[index + 1]] || 0;
    total += current < next ? -current : current;
  }
  return total > 0 ? total : null;
};

const parseNumber = (value: string) => /^\d+$/.test(value) ? Number(value) : romanToNumber(value);

export const resolveReference = (token: string): ResolvedReference | null => {
  const normalized = token.trim().replace(/\s+/g, ' ');
  const proposition = normalized.match(/^(?:\[([ivxlcdm]+)\.(\d+)\]|Proposition\s+([ivxlcdm]+))$/i);
  if (proposition) {
    if (proposition[1] && romanToNumber(proposition[1]) !== 1) return null;
    const number = proposition[2] ? Number(proposition[2]) : romanToNumber(proposition[3]);
    const lesson = BOOK_ONE_LESSONS.find(item => item.number === number);
    return lesson ? {
      id: lesson.slug,
      title: `Proposition ${lesson.number}`,
      preview: lesson.statement,
      path: `/elements/book-i/${lesson.slug}`
    } : null;
  }

  const foundation = normalized.match(/^(?:(i)\.)?(Post(?:ulate)?|Def(?:inition)?|C\.N\.|Common\s+Notion)\.?\s*([ivxlcdm]+|\d+)\.?$/i);
  if (!foundation) return null;
  if (foundation[1] && romanToNumber(foundation[1]) !== 1) return null;

  const rawKind = foundation[2].toLowerCase();
  const kind: FoundationKind = rawKind.startsWith('post')
    ? 'postulate'
    : rawKind.startsWith('def') ? 'definition' : 'common-notion';
  const number = parseNumber(foundation[3]);
  const entry = BOOK_ONE_FOUNDATIONS.find(item => item.kind === kind && item.number === number);
  const collection = kind === 'common-notion' ? 'common-notions' : `${kind}s`;
  return entry ? {
    id: entry.id,
    title: `${kind === 'common-notion' ? 'Common notion' : kind[0].toUpperCase() + kind.slice(1)} ${entry.number}`,
    preview: entry.text,
    path: `/elements/book-i/${collection}#${entry.id}`
  } : null;
};

const REFERENCE_PATTERN = /(\[(?:i|ii|iii)\.\d+\]|(?:i\.)?(?:Post(?:ulate)?|Def(?:inition)?|C\.N\.)\.?\s*(?:[ivxlcdm]+|\d+)|Common\s+Notion\s+\d+|Proposition\s+(?:i|ii|iii)\b)/gi;

export const splitTextReferences = (text: string) => {
  const parts: Array<{ text: string; reference: ResolvedReference | null }> = [];
  let cursor = 0;
  for (const match of text.matchAll(REFERENCE_PATTERN)) {
    const index = match.index;
    if (index > cursor) parts.push({ text: text.slice(cursor, index), reference: null });
    parts.push({ text: match[0], reference: resolveReference(match[0]) });
    cursor = index + match[0].length;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), reference: null });
  return parts;
};
