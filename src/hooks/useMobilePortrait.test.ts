import { describe, it, expect } from 'vitest';
import { detectMobilePortrait } from './useMobilePortrait';

describe('mobile portrait layout', () => {
  it.each([
    [390, 844, true],
    [360, 800, true],
    [844, 390, false],
    [1440, 900, false],
    [767, 900, true],
    [768, 1024, false],
    [640, 360, false],
  ] as const)('%i × %i', (width, height, expected) => {
    expect(detectMobilePortrait({ width, height, coarse: true })).toBe(expected);
  });
  it('supports narrow previews and explicit orientation', () => {
    expect(detectMobilePortrait({ width: 390, height: 844 })).toBe(true);
    expect(detectMobilePortrait({ width: 390, height: 844, portrait: false })).toBe(false);
    expect(detectMobilePortrait({ width: 820, height: 1180, userAgent: 'Mobile Safari' })).toBe(
      false,
    );
  });
  it('honors both overrides', () => {
    expect(detectMobilePortrait({ width: 1440, height: 900 }, 'portrait')).toBe(true);
    expect(detectMobilePortrait({ width: 390, height: 844 }, 'standard')).toBe(false);
  });
});
