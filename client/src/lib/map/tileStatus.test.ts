import { describe, expect, it } from 'vitest';
import { decideTileStatus } from './tileStatus';

// Tile-load outcome (S4.8). The decision is a pure function of the
// counts MapLibre reports — `load` for the style, `data` with
// sourceDataType `content` for each tile arrived, `error` for each
// tile failed, `idle` for the tiles in view settled — so the same cases cover the MapLibre
// provider (S11.1) as covered the previous provider before it.
describe('tile-load outcome (S4.8)', () => {
  it('is pending before the map settles', () => {
    expect(decideTileStatus({ loaded: 0, errored: 0, settled: false })).toBe('pending');
    expect(decideTileStatus({ loaded: 2, errored: 1, settled: false })).toBe('pending');
  });

  it('is ready when at least one tile arrived, even if others failed', () => {
    expect(decideTileStatus({ loaded: 1, errored: 0, settled: true })).toBe('ready');
    expect(decideTileStatus({ loaded: 3, errored: 5, settled: true })).toBe('ready');
  });

  it('is failed when tiles errored and none arrived', () => {
    expect(decideTileStatus({ loaded: 0, errored: 1, settled: true })).toBe('failed');
    expect(decideTileStatus({ loaded: 0, errored: 12, settled: true })).toBe('failed');
  });

  it('stays pending when the map settles with no tile traffic at all', () => {
    expect(decideTileStatus({ loaded: 0, errored: 0, settled: true })).toBe('pending');
  });

  // The MapLibre event mapping (S11.1): the provider settles only
  // once the style loaded AND the map went idle, so an error that
  // arrives before the style loads is still pending, not failed —
  // the map has not had its chance to show tiles yet.
  it('is pending on errors that arrive before the map settles', () => {
    expect(decideTileStatus({ loaded: 0, errored: 4, settled: false })).toBe('pending');
  });

  it('is ready when the map settles with tiles loaded and no errors', () => {
    expect(decideTileStatus({ loaded: 6, errored: 0, settled: true })).toBe('ready');
  });
});
