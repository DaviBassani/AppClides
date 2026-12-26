import { describe, expect, it } from 'vitest';
import { shouldZoomWithWheel } from './canvasInput';

describe('canvas wheel policy', () => {
  it('preserves ordinary page scrolling while embedded wheel zoom is off', () => {
    expect(shouldZoomWithWheel(false)).toBe(false);
  });

  it('owns wheel input only after explicit canvas zoom activation', () => {
    expect(shouldZoomWithWheel(true)).toBe(true);
  });

  it('uses the same policy as the standalone Studio when enabled by default', () => {
    expect(shouldZoomWithWheel(true)).toBe(true);
  });
});
