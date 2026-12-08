import type { ReactNode } from 'react';
import './decision.css';

export interface OptionDetailFact {
  label: string;
  value: ReactNode;
}

export interface OptionDetailProps {
  name: string;
  type?: string;
  address?: string;
  summary?: string;
  facts?: OptionDetailFact[];
  children?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function OptionDetail({
  name,
  type,
  address,
  summary,
  facts = [],
  children,
  actionLabel,
  onAction,
}: OptionDetailProps) {
  return (
    <article className="option-detail">
      <header className="option-detail__hero">
        {type && <p className="decision-kicker">{type}</p>}
        <h1 className="option-detail__title">{name}</h1>
        {address && <p className="option-detail__address">{address}</p>}
        {summary && <p className="decision-intro">{summary}</p>}
        {actionLabel && (
          <button className="decision-button" onClick={onAction} type="button">
            {actionLabel}
          </button>
        )}
      </header>
      <div className="option-detail__grid">
        <div className="detail-content">{children}</div>
        {facts.length > 0 && (
          <aside className="option-detail__panel" aria-label="Location details">
            <h2>Before you go</h2>
            <ul className="option-detail__facts">
              {facts.map((fact, index) => (
                <li key={`${fact.label}-${index}`}>
                  <strong>{fact.label}</strong>
                  {fact.value}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </article>
  );
}
