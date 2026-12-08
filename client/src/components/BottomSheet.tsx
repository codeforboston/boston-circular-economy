import { useEffect, useRef, type ReactNode } from 'react';
import './BottomSheet.css';

interface BottomSheetProps {
  /** Sheet title, shown at the top and used as the dialog label. */
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Modal bottom sheet (§20B of the component system): a card that slides up
 * from the bottom over a scrim, at most 60% of the viewport height, with a
 * grab handle, a visible X, and a pinned close behaviour — Escape, scrim
 * tap, and X all close it. Focus moves to the title on open, Tab cycles
 * inside the sheet, and focus returns to the element that opened it.
 *
 * Generic on purpose: the "More filters" sheet (decision 54) is the same
 * kind of sheet, so a later story can reuse this instead of building a
 * second one. It never holds a primary action for the current step, a
 * progress indicator, or a multi-step flow — reading material only.
 */
export default function BottomSheet({ title, onClose, children }: BottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<Element | null>(null);

  useEffect(() => {
    openerRef.current = document.activeElement;
    titleRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      // Keep Tab inside the sheet while it is open.
      const focusable = [...sheetRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )].filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      // Focus returns to the link that opened the sheet.
      if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
    };
  }, [onClose]);

  return (
    <div className="bottom-sheet-scrim" onClick={onClose}>
      <div
        ref={sheetRef}
        className="bottom-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bottom-sheet__handle" aria-hidden="true" />
        <div className="bottom-sheet__header">
          <h2 ref={titleRef} tabIndex={-1} className="bottom-sheet__title">
            {title}
          </h2>
          <button
            type="button"
            className="bottom-sheet__close"
            aria-label={`Close ${title}`}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <div className="bottom-sheet__content">{children}</div>
      </div>
    </div>
  );
}
