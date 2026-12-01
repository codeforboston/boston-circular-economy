import type { ReactNode } from 'react';
import './decision.css';

export interface DecisionEmptyStateProps {
  title: string;
  children: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function DecisionEmptyState({
  title,
  children,
  actionLabel,
  onAction,
}: DecisionEmptyStateProps) {
  return (
    <section className="decision-empty" role="status">
      <h2>{title}</h2>
      <div>{children}</div>
      {actionLabel && (
        <div className="decision-actions">
          <button className="decision-button" onClick={onAction} type="button">
            {actionLabel}
          </button>
        </div>
      )}
    </section>
  );
}
