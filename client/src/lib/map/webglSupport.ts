/** WebGL availability (S11.3, plan §7).
 *
 * MapLibre v6 requires WebGL2 — WebGL1 support was removed, and the
 * Map constructor throws a `GPUInitializationError` when no WebGL2
 * context can be created. So only a WebGL2 context counts as
 * available: a browser with WebGL1 only cannot show the map under
 * v6 (under v5 it could — v5 fell back to WebGL1 — and the probe
 * used to accept it; that fallback is gone, so the probe changed
 * with the upgrade in S11.6). The probe runs before the engine is
 * loaded, so a browser with no WebGL at all never loads it. */

export const WEBGL_UNAVAILABLE_MESSAGE = 'WebGL is not available in this browser.';

/** The smallest canvas shape the probe needs — a test seam, so the
 * probe is unit-testable without a DOM: the tests pass a fake
 * canvas, the provider passes none and gets a real one. */
export type WebGLCanvasLike = {
  getContext: (kind: string) => unknown;
};

function defaultCreateCanvas(): WebGLCanvasLike | null {
  if (typeof document === 'undefined') return null;
  return document.createElement('canvas');
}

export function isWebGLAvailable(
  createCanvas: () => WebGLCanvasLike | null = defaultCreateCanvas,
): boolean {
  try {
    const canvas = createCanvas();
    if (!canvas) return false;
    // WebGL2 only (S11.6): v6 has no WebGL1 fallback, so a WebGL1
    // context is not enough to show the map.
    const gl2 = canvas.getContext('webgl2');
    return gl2 !== null && gl2 !== undefined;
  } catch {
    return false;
  }
}

/** True when an error is a WebGL failure — the constructor throw, or
 * the probe throw above. MapView uses this to tell a browser that
 * cannot show the map from any other map failure, so each gets its
 * own words. The v6 constructor throws `GPUInitializationError`
 * ("WebGL2 is required to display this map…"), so the check matches
 * that error by name as well as by message — the name survives even
 * if the message wording changes. */
export function isWebGLFailure(error: unknown): boolean {
  if (error instanceof Error && error.name === 'GPUInitializationError') {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /webgl/i.test(message);
}
