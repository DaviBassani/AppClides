import { describe, expect, it } from 'vitest';
import { shouldZoomWithWheel } from './canvasInput';

describe('canvas wheel policy', () => {
  it('preserves ordinary wheel scrolling in embedded canvases', () => {
    expect(shouldZoomWithWheel(true, { ctrlKey: false, metaKey: false })).toBe(false);
  });

  it('accepts Ctrl or Command wheel as an explicit zoom gesture', () => {
    expect(shouldZoomWithWheel(true, { ctrlKey: true, metaKey: false })).toBe(true);
    expect(shouldZoomWithWheel(true, { ctrlKey: false, metaKey: true })).toBe(true);
  });

  it('keeps the standalone Studio wheel zoom unchanged', () => {
    expect(shouldZoomWithWheel(false, { ctrlKey: false, metaKey: false })).toBe(true);
  });
});
