import { useRef } from 'react';
import './ViewSwitch.css';

export type ResultsView = 'list' | 'map';

interface ViewSwitchProps {
  view: ResultsView;
  onChange: (view: ResultsView) => void;
  /** Ref to the checked button, so the page can return focus here. */
  checkedButtonRef?: (el: HTMLButtonElement | null) => void;
}

/**
 * The LIST / MAP switch (S4.9, decision 47, UI §3): two buttons side
 * by side, each 56px high. LIST is selected by default; the selected
 * view is Charles Blue fill with white text, the unselected view is
 * white with a 2px blue border and blue text. A radio group: Tab
 * reaches the switch once, arrow keys move between LIST and MAP.
 */
export default function ViewSwitch({ view, onChange, checkedButtonRef }: ViewSwitchProps) {
  const listRef = useRef<HTMLButtonElement | null>(null);
  const mapRef = useRef<HTMLButtonElement | null>(null);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next = view === 'list' ? 'map' : 'list';
    onChange(next);
    // Focus follows the choice, so the next Tab leaves from the new view.
    requestAnimationFrame(() => {
      (next === 'list' ? listRef.current : mapRef.current)?.focus();
    });
  };

  const setRef =
    (which: ResultsView) =>
    (el: HTMLButtonElement | null): void => {
      if (which === 'list') listRef.current = el;
      else mapRef.current = el;
      if (which === view) checkedButtonRef?.(el);
    };

  return (
    <div
      className="view-switch"
      role="radiogroup"
      aria-label="Results view"
      onKeyDown={onKeyDown}
    >
      <button
        ref={setRef('list')}
        type="button"
        role="radio"
        aria-checked={view === 'list'}
        tabIndex={view === 'list' ? 0 : -1}
        className="view-switch__button"
        onClick={() => onChange('list')}
      >
        List
      </button>
      <button
        ref={setRef('map')}
        type="button"
        role="radio"
        aria-checked={view === 'map'}
        tabIndex={view === 'map' ? 0 : -1}
        className="view-switch__button"
        onClick={() => onChange('map')}
      >
        Map
      </button>
    </div>
  );
}
