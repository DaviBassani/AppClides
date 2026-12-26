import { describe, expect, it } from 'vitest';
import { decodePathAnchor } from './url';

describe('path anchors', () => {
  it('decodes valid fragments', () => {
    expect(decodePathAnchor('/elements/book-i/definitions#definition-15')).toBe('definition-15');
    expect(decodePathAnchor('/elements/book-i#book%20map')).toBe('book map');
  });

  it('ignores missing, empty, and malformed fragments', () => {
    expect(decodePathAnchor('/elements')).toBeNull();
    expect(decodePathAnchor('/elements#')).toBeNull();
    expect(decodePathAnchor('/elements#%')).toBeNull();
    expect(decodePathAnchor('/elements#%E0%A4%A')).toBeNull();
  });
});
