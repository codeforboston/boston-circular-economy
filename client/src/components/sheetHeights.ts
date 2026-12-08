/**
 * Results-sheet heights (S4.9, decision 47, component-system §20A).
 *
 * Three detents, measured against the map area the sheet sits over
 * (the viewport below the header and the LIST / MAP switch), not the
 * whole viewport: peek is a fixed 144px, half is 50% of the map area,
 * full is 88% — so the sheet never covers the header or the switch,
 * and a strip of map stays visible at the top even at full height.
 * The drag snaps to the nearest detent; the buttons jump straight to
 * one. Drag is pointer-only by nature; the buttons are the keyboard
 * path to every height.
 */
export type SheetHeight = 'peek' | 'half' | 'full';

export const SHEET_HEIGHTS: SheetHeight[] = ['peek', 'half', 'full'];

/** Peek height in pixels (§20A: about 144px — grab handle, count line, first row). */
export const SHEET_PEEK_PX = 144;

export function sheetHeightPx(height: SheetHeight, mapAreaHeight: number): number {
  switch (height) {
    case 'peek':
      return SHEET_PEEK_PX;
    case 'half':
      return Math.round(mapAreaHeight * 0.5);
    case 'full':
      return Math.round(mapAreaHeight * 0.88);
  }
}

/** The detent nearest a dragged height, so a drag always lands on a real height. */
export function nearestSheetHeight(draggedPx: number, mapAreaHeight: number): SheetHeight {
  let nearest: SheetHeight = 'peek';
  let nearestDistance = Math.abs(draggedPx - sheetHeightPx('peek', mapAreaHeight));
  for (const height of SHEET_HEIGHTS.slice(1)) {
    const distance = Math.abs(draggedPx - sheetHeightPx(height, mapAreaHeight));
    if (distance < nearestDistance) {
      nearest = height;
      nearestDistance = distance;
    }
  }
  return nearest;
}

/** One detent up or down — the Escape key's step, and the drag's direction step. */
export function stepSheetHeight(current: SheetHeight, direction: 'up' | 'down'): SheetHeight {
  const index = SHEET_HEIGHTS.indexOf(current);
  const next = direction === 'up' ? index + 1 : index - 1;
  return SHEET_HEIGHTS[Math.max(0, Math.min(SHEET_HEIGHTS.length - 1, next))];
}
