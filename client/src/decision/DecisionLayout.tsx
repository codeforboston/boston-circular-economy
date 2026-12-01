import { useEffect, useRef, type ReactNode } from 'react';
import './decision.css';


export interface DecisionStep {
  id: string;
  label: string;
}


export interface DecisionLayoutProps {
  children: ReactNode;
  currentStep?: number;
  steps?: DecisionStep[];
  onBack?: () => void;
  backLabel?: string;
  mainClassName?: string;
  /** Session-storage key holding a scroll Y to restore on mount (back-to-results, S10.1). */
  restoreScrollKey?: string;
}


export function DecisionLayout({
  children,
  currentStep,
  steps,
  onBack,
  backLabel = 'Back',
  mainClassName = '',
  restoreScrollKey,
}: DecisionLayoutProps) {
  const mainRef = useRef<HTMLElement>(null);
  const stepCount = steps?.length ?? 0;
  const hasProgress = currentStep !== undefined && stepCount > 0;
  const currentLabel = hasProgress ? steps?.[currentStep - 1]?.label : undefined;
  const progress = hasProgress ? Math.max(0, Math.min(100, (currentStep / stepCount) * 100)) : 0;


  useEffect(() => {
    let focusFrame = 0;
    let stabilizationTimer = 0;
    let headingObserver: MutationObserver | undefined;
    // Back-to-results (S10.1): read the saved scroll Y once at mount,
    // then clear the key — the 120ms stabilization re-run still sees
    // the value in this closure, and a later fresh visit starts at
    // the top. Clearing on unmount would be wrong: the unmount is
    // the trip to the detail page, before the return reads the key.
    let savedY: number | null = null;
    if (restoreScrollKey) {
      try {
        const raw = window.sessionStorage.getItem(restoreScrollKey);
        const parsed = raw === null ? null : Number(raw);
        savedY = parsed !== null && Number.isFinite(parsed) ? parsed : null;
        window.sessionStorage.removeItem(restoreScrollKey);
      } catch {
        savedY = null;
      }
    }
    const enterPage = () => {
      window.scrollTo({ left: 0, top: savedY ?? 0, behavior: 'auto' });
      const heading = mainRef.current?.querySelector<HTMLHeadingElement>('h1');
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      headingObserver?.disconnect();
    };
    const routeFrame = window.requestAnimationFrame(() => {
      focusFrame = window.requestAnimationFrame(() => {
        enterPage();
        stabilizationTimer = window.setTimeout(enterPage, 120);
      });
    });


    if (mainRef.current) {
      headingObserver = new MutationObserver(enterPage);
      headingObserver.observe(mainRef.current, { childList: true, subtree: true });
    }


    return () => {
      window.cancelAnimationFrame(routeFrame);
      window.cancelAnimationFrame(focusFrame);
      window.clearTimeout(stabilizationTimer);
      headingObserver?.disconnect();
    };
  }, []);


  return (
    <div className="decision-shell">
      <div className="decision-utility">
        <div className="decision-utility__inner">
          <button className="decision-back" type="button" onClick={onBack} disabled={!onBack}>
            {backLabel}
          </button>
          <span>Repair help</span>
        </div>
      </div>
      {hasProgress && (
        <nav className="decision-progress" aria-label="Repair help progress">
          <div className="decision-progress__inner">
            <span className="decision-progress__label" id="decision-progress-label">
              Step {currentStep} of {stepCount}
              {currentLabel ? `: ${currentLabel}` : ''}
            </span>
            <div
              className="decision-progress__track"
              role="progressbar"
              aria-labelledby="decision-progress-label"
              aria-valuemin={1}
              aria-valuemax={stepCount}
              aria-valuenow={currentStep}
            >
              <div
                className="decision-progress__value"
                style={{ width: `${progress}%` }}
                aria-hidden="true"
              />
            </div>
          </div>
        </nav>
      )}
      <main ref={mainRef} className={`decision-main ${mainClassName}`.trim()}>{children}</main>
    </div>
  );
}

