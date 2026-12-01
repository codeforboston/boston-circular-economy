import { describe, expect, it } from 'vitest';
import {
  nearestSheetHeight,
  SHEET_PEEK_PX,
  sheetHeightPx,
  stepSheetHeight,
  type SheetHeight,
} from './sheetHeights';
import { resultSummaryLine } from '../decision/resultSummary';
import type { JourneyState } from '../decision/journeyState';

describe('sheet heights (S4.9)', () => {
  const mapArea = 700;

  it('peek is a fixed 144px; half is 50% and full is 88% of the map area', () => {
    expect(SHEET_PEEK_PX).toBe(144);
    expect(sheetHeightPx('peek', mapArea)).toBe(144);
    expect(sheetHeightPx('half', mapArea)).toBe(350);
    expect(sheetHeightPx('full', mapArea)).toBe(616);
  });

  it('a drag snaps to the nearest detent', () => {
    expect(nearestSheetHeight(150, mapArea)).toBe('peek');
    expect(nearestSheetHeight(300, mapArea)).toBe('half');
    expect(nearestSheetHeight(500, mapArea)).toBe('full');
    expect(nearestSheetHeight(200, mapArea)).toBe('peek');
  });

  it('steps move one detent and stop at the ends', () => {
    expect(stepSheetHeight('peek', 'up')).toBe('half');
    expect(stepSheetHeight('half', 'up')).toBe('full');
    expect(stepSheetHeight('full', 'up')).toBe('full');
    expect(stepSheetHeight('full', 'down')).toBe('half');
    expect(stepSheetHeight('half', 'down')).toBe('peek');
    expect(stepSheetHeight('peek', 'down')).toBe('peek');
  });

  it('every height is reachable in order', () => {
    const order: SheetHeight[] = ['peek', 'half', 'full'];
    let height: SheetHeight = 'peek';
    const seen: SheetHeight[] = [height];
    while (height !== 'full') {
      height = stepSheetHeight(height, 'up');
      seen.push(height);
    }
    expect(seen).toEqual(order);
  });
});

describe('results summary line (S4.9)', () => {
  const journey: JourneyState = {
    goal: 'repair',
    items: [{ id: 'jacket', type: 'Clothing or textiles', brand: '', model: '' }],
    priority: 'money',
    travelMode: 'transit',
    locationInput: '02131',
    willingDistance: 5,
  };

  it('repeats the whole search in one sentence', () => {
    expect(resultSummaryLine(journey)).toBe(
      'Clothing or textiles. Repair. Free first. Near 02131. Up to 5 miles.',
    );
  });

  it('leaves out parts with no answer instead of guessing', () => {
    expect(resultSummaryLine({ goal: 'reuse', items: [], locationInput: '  ' })).toBe('Reuse.');
  });

  it('says "mile" for a distance of one', () => {
    expect(resultSummaryLine({ ...journey, willingDistance: 1 })).toContain('Up to 1 mile.');
  });

  it('names the time priority as soonest first', () => {
    expect(resultSummaryLine({ ...journey, priority: 'time' })).toContain('Soonest first.');
  });
});
