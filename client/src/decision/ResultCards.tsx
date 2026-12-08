import './decision.css';

export interface ResultFact {
  label: string;
}

export interface DecisionResult {
  id: string | number;
  name: string;
  type?: string;
  summary?: string;
  facts?: ResultFact[];
}

export interface ResultCardsProps {
  results: DecisionResult[];
  heading?: string;
  headingId?: string;
  onSelect: (result: DecisionResult) => void;
  selectLabel?: string;
  // S4.4: list–map sync. `selectedId` marks the picked card; `onHighlight`
  // picks a card without leaving the page (card click or "Show on map").
  // Pages that do not pass it keep the old behaviour: cards only navigate.
  selectedId?: string | number;
  onHighlight?: (result: DecisionResult) => void;
  highlightLabel?: string;
}

export function ResultCards({
  results,
  heading = 'Options',
  headingId = 'decision-results-heading',
  onSelect,
  selectLabel = 'View details',
  selectedId,
  onHighlight,
  highlightLabel = 'Show on map',
}: ResultCardsProps) {
  return (
    <section aria-labelledby={headingId}>
      <h2 className="decision-section-heading" id={headingId}>
        {heading}
      </h2>
      <div className="result-list">
        {results.map((result) => {
          const isSelected = selectedId !== undefined && result.id === selectedId;
          return (
            <article
              className={`result-card${isSelected ? ' is-selected' : ''}${onHighlight ? ' result-card--clickable' : ''}`}
              data-result-id={result.id}
              // Script-focusable only (tabIndex -1): a marker pick or
              // a cluster at maximum zoom moves focus to this row
              // (plan §7), without adding 100 rows to the Tab order.
              tabIndex={-1}
              aria-current={isSelected ? true : undefined}
              key={result.id}
              onClick={onHighlight ? () => onHighlight(result) : undefined}
            >
              <div>
                {result.type && <p className="result-card__type">{result.type}</p>}
                <h3 className="result-card__title">{result.name}</h3>
                {result.summary && <p className="result-card__summary">{result.summary}</p>}
                {result.facts && result.facts.length > 0 && (
                  <ul className="result-card__facts">
                    {result.facts.map((fact, index) => (
                      <li className="result-card__fact" key={`${result.id}-${index}`}>
                        {fact.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {onHighlight ? (
                <div className="result-card__actions">
                  <button
                    className="decision-button decision-button--secondary result-card__action"
                    onClick={(event) => {
                      event.stopPropagation();
                      onHighlight(result);
                    }}
                    type="button"
                  >
                    {highlightLabel}
                    <span className="visually-hidden">: {result.name}</span>
                  </button>
                  <button
                    className="decision-button decision-button--secondary result-card__action"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(result);
                    }}
                    type="button"
                  >
                    {selectLabel}
                    <span className="visually-hidden">: {result.name}</span>
                  </button>
                </div>
              ) : (
                <button
                  className="decision-button decision-button--secondary result-card__action"
                  onClick={() => onSelect(result)}
                  type="button"
                >
                  {selectLabel}
                  <span className="visually-hidden">: {result.name}</span>
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
