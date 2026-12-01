/** Camera-motion duration (S11.2, S11.3, plan §7).
 *
 * The one place that decides whether a camera move animates or
 * jumps. A move jumps (duration 0) when the user prefers reduced
 * motion — cluster zoom and fly-to animation are disabled, the map
 * jumps to the new view instead — or while the style has not loaded:
 * an animated camera move advances on the map's render frames, and
 * MapLibre only schedules a repaint once a style has loaded, so an
 * animated move while the style is unloaded is parked forever and
 * never arrives. Duration 0 applies synchronously, with no render
 * frame needed, so a move that must arrive in the tile-failed state
 * still arrives. */

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function cameraDurationMs(
  requestedMs: number,
  args: {
    /** True once the map style has loaded. */
    styleLoaded: boolean;
    /** Overrides the live preference — the tests pass it, the
     * provider leaves it unset and reads the live preference. */
    reducedMotion?: boolean;
  },
): number {
  const reduced = args.reducedMotion ?? prefersReducedMotion();
  return reduced || !args.styleLoaded ? 0 : requestedMs;
}
