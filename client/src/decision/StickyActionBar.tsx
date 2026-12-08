import { useEffect, type ReactNode } from 'react';
import './StickyActionBar.css';

export interface StickyActionBarProps {
  /** The one primary action — a button or a link. Never a second action. */
  children: ReactNode;
  /** Label for the bar region, e.g. "Continue" or "Registration". */
  ariaLabel?: string;
  /**
   * The reason the action is disabled, in plain words — shown in a strip
   * directly above the button, only while the action is disabled. Pass
   * nothing when the action is live: the strip disappears with it (§11).
   * The caller decides when the action is disabled; this component only
   * shows the reason it is given.
   */
  disabledReason?: string;
}

/**
 * The sticky bottom action bar (component-system.md §11, S10.4). One
 * action only, fixed to the bottom of the viewport, always in reach:
 * white, 1px top border, 72px of content plus the phone's safe-area
 * inset at the bottom, one primary button at least 56px high, full
 * width inside the bar. BACK never sits in it — BACK stays the text
 * link at the top of the page. Desktop centres the bar in the Fleet
 * container (max 1066px) instead of full width.
 *
 * The bar never covers content or the footer: every page that carries
 * it gives its content bottom padding of bar height + safe area +
 * 16px (`.decision-main--has-bar`, `.feedback-page--has-bar`,
 * `.event-detail-content`), and this component marks the page with a
 * `has-sticky-action-bar` class on the body while it is mounted, so
 * the global footer gets the same clearance below it.
 */
export function StickyActionBar({ children, ariaLabel, disabledReason }: StickyActionBarProps) {
  useEffect(() => {
    document.body.classList.add('has-sticky-action-bar');
    return () => {
      document.body.classList.remove('has-sticky-action-bar');
    };
  }, []);

  return (
    <div className="sticky-action-bar" role="region" aria-label={ariaLabel}>
      {disabledReason !== undefined && disabledReason !== '' && (
        <p className="sticky-action-bar__reason" role="status">
          {disabledReason}
        </p>
      )}
      <div className="sticky-action-bar__inner">{children}</div>
    </div>
  );
}
