/** Tile-load outcome for the map (S4.8, Issue #74).
 *
 * MapLibre reports the background in events, not per-tile callbacks:
 * `load` when the style is ready, `data` with sourceDataType
 * `content` when a vector tile arrives, `error` when a tile (or
 * glyph, or sprite) fails, and `idle` once the tiles in view have
 * all settled — settled either way, so `idle` alone cannot tell
 * success from failure. A style that fails outright settles the same way (the provider reports
 * settled once the style-error grace has passed with no style, since no tile can arrive
 * without one). The counts decide: one tile arrived means the map has a background to show,
 * even if other tiles failed; no tile arrived and at least one
 * errored means the background is missing entirely. */
export type TileStatus = 'ready' | 'failed' | 'pending';

export function decideTileStatus(args: {
  /** Tiles that arrived. */
  loaded: number;
  /** Tiles that errored. */
  errored: number;
  /** True once the map has settled for the tiles in view. */
  settled: boolean;
}): TileStatus {
  if (!args.settled) return 'pending';
  if (args.loaded > 0) return 'ready';
  if (args.errored > 0) return 'failed';
  return 'pending';
}
