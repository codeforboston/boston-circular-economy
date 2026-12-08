import { describe, expect, it } from 'vitest';
import { cameraDurationMs } from './cameraMotion';

// The decision table is pure — the reduced-motion value is passed
// in, so these tests need no DOM. The live read
// (`prefersReducedMotion`, `window.matchMedia`) is covered by the
// S11.3 browser gates, which run with reduced motion emulated and
// check the cluster zoom and fly-to jump instead of animating.
describe('cameraDurationMs', () => {
  it('jumps when the user prefers reduced motion, even with the style loaded', () => {
    expect(cameraDurationMs(500, { styleLoaded: true, reducedMotion: true })).toBe(0);
    expect(cameraDurationMs(1500, { styleLoaded: true, reducedMotion: true })).toBe(0);
  });

  it('jumps while the style has not loaded, even without reduced motion', () => {
    expect(cameraDurationMs(500, { styleLoaded: false, reducedMotion: false })).toBe(0);
  });

  it('animates only with the style loaded and no reduced-motion preference', () => {
    expect(cameraDurationMs(500, { styleLoaded: true, reducedMotion: false })).toBe(500);
  });
});
