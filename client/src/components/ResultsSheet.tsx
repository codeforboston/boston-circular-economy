import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  nearestSheetHeight,
  SHEET_HEIGHTS,
  sheetHeightPx,
  stepSheetHeight,
  type SheetHeight,
} from './sheetHeights';
import './ResultsSheet.css';

interface ResultsSheetProps {
  /** The count line, e.g. "Showing the first 10 of 22 matching providers". */
  countText: string;
  /** Escape from peek returns focus here — the LIST / MAP switch. */
  onEscapeToSwitch: () => void;
  children: ReactNode;
}

const HEIGHT_LABELS: Record<SheetHeight, string> = {
  peek: 'Peek',
  half: 'Half',
  full: 'Full',
};

/**
 * The results sheet (S4.9, decision 47, component-system §20A): the
 * list over the map background in MAP view. Three heights — peek
 * (144px), half (50% of the map area, the default), full (88%) —
 * reached by drag on the header or by the height buttons; a grab
 * handle; a visible X that returns the sheet to peek; no scrim; never
 * dismissed entirely, because the list is the answer and there is no
 * screen to dismiss it to.
 *
 * Two deliberate deviations from §20A, both recorded in the S4.9
 * backlog entry: the sheet does NOT trap Tab — a trap would hide the
 * map markers from keyboard users and break S4.6 — and the height
 * buttons are a three-way Peek / Half / Full control, because §20A's
 * two foot buttons ("See all places" to full, "Show less" to peek)
 * cannot reach half by button, and the acceptance needs every height
 * reachable by button. The foot buttons are kept as well, at the end
 * of the sheet's scrolling list.
 */
export default function ResultsSheet({ countText, onEscapeToSwitch, children }: ResultsSheetProps) {
  const [height, setHeight] = useState<SheetHeight>('half');
  const [dragging, setDragging] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);

  // Opening MAP view mounts the sheet, and focus moves to the count
  // line (§20A) — the sheet is the list, so the count is the heading.
  useEffect(() => {
    const frame = requestAnimationFrame(() => countRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, []);

  const mapAreaHeight = () => sheetRef.current?.parentElement?.clientHeight ?? 0;

  const onHeaderPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    // Buttons keep their own behaviour — a drag starts from the
    // handle or the header's empty space, never from a button.
    if ((event.target as HTMLElement).closest('button')) return;
    if (!sheetRef.current || !headerRef.current) return;
    dragRef.current = { startY: event.clientY, startHeight: sheetRef.current.offsetHeight };
    headerRef.current.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onHeaderPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !sheetRef.current) return;
    const area = mapAreaHeight();
    const next = drag.startHeight + (drag.startY - event.clientY);
    const clamped = Math.max(
      sheetHeightPx('peek', area),
      Math.min(sheetHeightPx('full', area), next),
    );
    sheetRef.current.style.height = `${clamped}px`;
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !sheetRef.current) return;
    dragRef.current = null;
    setDragging(false);
    const landed = sheetRef.current.offsetHeight;
    sheetRef.current.style.height = '';
    setHeight(nearestSheetHeight(landed, mapAreaHeight()));
    if (headerRef.current?.hasPointerCapture(event.pointerId)) {
      headerRef.current.releasePointerCapture(event.pointerId);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    if (height === 'peek') {
      onEscapeToSwitch();
    } else {
      setHeight(stepSheetHeight(height, 'down'));
    }
  };

  return (
    <section
      ref={sheetRef}
      className={`results-sheet results-sheet--${height}${dragging ? ' results-sheet--dragging' : ''}`}
      role="region"
      aria-label="Providers near you"
      data-sheet-height={height}
      onKeyDown={onKeyDown}
    >
      <div
        ref={headerRef}
        className="results-sheet__header"
        onPointerDown={onHeaderPointerDown}
        onPointerMove={onHeaderPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="results-sheet__handle" aria-hidden="true" />
        <div className="results-sheet__title-row">
          <p className="results-sheet__count" ref={countRef} tabIndex={-1} aria-live="polite">
            {countText}
          </p>
          <button
            type="button"
            className="results-sheet__close"
            aria-label="Collapse sheet to peek"
            onClick={() => setHeight('peek')}
          >
            ×
          </button>
        </div>
        <div className="results-sheet__heights" role="group" aria-label="Sheet height">
          {SHEET_HEIGHTS.map((option) => (
            <button
              key={option}
              type="button"
              className="results-sheet__height-button"
              aria-pressed={height === option}
              aria-label={`Sheet height: ${HEIGHT_LABELS[option]}`}
              onClick={() => setHeight(option)}
            >
              {HEIGHT_LABELS[option]}
            </button>
          ))}
        </div>
      </div>
      <div className="results-sheet__content">{children}</div>
      {height !== 'peek' && (
        <div className="results-sheet__foot">
          {height !== 'full' && (
            <button
              type="button"
              className="decision-button decision-button--secondary results-sheet__foot-button"
              onClick={() => setHeight('full')}
            >
              See all places
            </button>
          )}
          <button
            type="button"
            className="decision-button decision-button--secondary results-sheet__foot-button"
            onClick={() => setHeight('peek')}
          >
            Show less
          </button>
        </div>
      )}
    </section>
  );
}
