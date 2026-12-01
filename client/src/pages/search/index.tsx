import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import {
  adaptSearchOptions,
  checkSearchParams,
  DecisionEmptyState,
  DecisionLayout,
  optionFacts,
  parseSearchParams,
  ResultCards,
  ReuseCoverage,
  reuseActivitySentence,
  serviceTypeTitle,
  type RepairOption,
  type ValidSearchParams,
} from '../../decision';
import { getLocations } from '../../lib/api';

export const Route = createFileRoute('/search/')({
  validateSearch: (search) => parseSearchParams(search),
  component: SearchPage,
});

/** The /search page shows the first 10 matching providers. */
const FIRST_PAGE_SIZE = 10;

function SearchPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const searchKey = JSON.stringify(search);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const check = useMemo(() => checkSearchParams(search), [searchKey]);
  const [options, setOptions] = useState<RepairOption[]>([]);
  const [total, setTotal] = useState(0);
  const [shownCount, setShownCount] = useState(FIRST_PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!check.valid) {
      setLoading(false);
      return;
    }
    const params: ValidSearchParams = check.params;
    // One call with all four params — the server filters by service-type,
    // category, and distance from the ZIP centre (S1.2), so no per-activity
    // calls and no client-side dedupe are needed any more.
    let cancelled = false;
    setLoading(true);
    setError('');
    // A new search starts back at the first page (S1.3).
    setShownCount(FIRST_PAGE_SIZE);
    getLocations({
      'service-type': params.serviceType,
      category: params.category,
      zipcode: params.zipcode,
      radius: params.radius,
      limit: 100,
    })
      .then((response) => {
        if (cancelled) return;
        setTotal(response.meta.total);
        setOptions(adaptSearchOptions(response.data, params.serviceType, params.category));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        // A well-formed ZIP the listings do not cover is a server 400;
        // say so in plain words instead of the generic load failure.
        const message = err instanceof Error ? err.message : '';
        if (/not covered by the listings/.test(message)) {
          setError(
            `We do not have listings under ZIP ${params.zipcode} yet, so we cannot work out distances from it. Try a Boston-area ZIP, or go back and choose another search.`,
          );
        } else {
          setError('We could not load listings right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [check]);

  const viewOption = (option: RepairOption) => {
    void navigate({ to: '/options/$optionId', params: { optionId: option.id } });
  };

  const cardResults = (group: RepairOption[]) =>
    group.map((option) => {
      // S5.1: on a reuse search each card says what the place does, in
      // plain words, after the accepted-items line.
      const activitySentence =
        params.serviceType === 'reuse' ? reuseActivitySentence(option.activities) : undefined;
      const facts = optionFacts(option).map((label) => ({ label }));
      if (activitySentence) facts.push({ label: activitySentence });
      return {
        id: option.id,
        name: option.name,
        type: option.optionType,
        summary: option.address,
        facts,
      };
    });

  if (!check.valid) {
    return (
      <DecisionLayout
        mainClassName="decision-main--wide"
        onBack={() => void navigate({ to: '/decision/goal' })}
        backLabel="Back to decide"
      >
        <p className="decision-kicker">Search</p>
        <h1 className="decision-title">This search link needs a fix</h1>
        <DecisionEmptyState title="We could not run this search">
          <p>Something is missing or wrong in the link:</p>
          <ul>
            {check.problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
          <p>
            A working search link looks like this: a five-digit ZIP code, a distance in miles, an
            item category, and a service type of repair, reuse, or donate.
          </p>
          <div className="decision-actions decision-actions--centered">
            <button
              className="decision-button"
              type="button"
              onClick={() => void navigate({ to: '/decision/goal' })}
            >
              Back to decide
            </button>
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={() => void navigate({ to: '/' })}
            >
              Start over
            </button>
          </div>
        </DecisionEmptyState>
      </DecisionLayout>
    );
  }

  const params = check.params;
  // SHOW MORE (S1.3): first paint shows at most 10; each tap loads the
  // next 10 from the already-fetched set (client-side slicing — the API
  // returns the whole filtered set, capped at 100). Appending below keeps
  // the reader's place; nothing scrolls back to the top.
  const shown = options.slice(0, shownCount);
  const allShown = shown.length >= options.length;
  const grouped = {
    free: shown.filter((option) => option.costGroup === 'free'),
    paid: shown.filter((option) => option.costGroup === 'paid'),
    unknown: shown.filter((option) => option.costGroup === 'unknown'),
  };
  const searchContext = `Near ZIP ${params.zipcode}, within ${params.radius} ${
    params.radius === 1 ? 'mile' : 'miles'
  }${params.category ? `, for ${params.category}` : ', for all item types'}.`;

  return (
    <DecisionLayout
      mainClassName="decision-main--wide"
      onBack={() => void navigate({ to: '/decision/goal' })}
      backLabel="Back to decide"
    >
      <p className="decision-kicker">{serviceTypeTitle(params.serviceType)}</p>
      <h1 className="decision-title">{serviceTypeTitle(params.serviceType)}</h1>
      <p className="decision-intro">
        {searchContext} Contact each provider to confirm your exact item, price, timing,
        registration needs, and availability before making a trip.
      </p>
      <div className="preview-notice" role="note">
        <strong>Preview data:</strong> Listings are not endorsements. Distances are straight-line
        distances from the centre of your ZIP.
        {total > FIRST_PAGE_SIZE && !allShown
          ? ` Showing the first ${shown.length} of ${total} matching providers.`
          : ''}
        {total > FIRST_PAGE_SIZE && allShown ? ` Showing all ${total} matching providers.` : ''}
        {` Unknown details stay clearly marked.`}
      </div>

      {/* S5.4: with no category the search is unfiltered — the page
        says so here, and every card carries the unconfirmed note, so
        no provider is presented as a match for the item. */}
      {!loading && !error && params.category === undefined && (
        <p className="acceptance-warning" role="note">
          <strong>No item category was given:</strong> these results are not filtered by what
          each place takes, so a place listed here may not take your item — not confirmed, call
          first before you go.
        </p>
      )}

      {/* S5.1: on a reuse search the eight reuse ways come first, with
        honest counts — including the empty state below, where every
        way reads as no providers. */}
      {!loading && !error && params.serviceType === 'reuse' && <ReuseCoverage options={options} />}

      {loading && (
        <div className="decision-loading" role="status">
          Loading {params.serviceType} options…
        </div>
      )}
      {error && (
        <DecisionEmptyState
          title="The listings did not load"
          actionLabel="Try again"
          onAction={() => window.location.reload()}
        >
          <p>{error}</p>
          <div className="decision-actions decision-actions--centered">
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={() => void navigate({ to: '/decision/goal' })}
            >
              Back to decide
            </button>
          </div>
        </DecisionEmptyState>
      )}
      {!loading && !error && options.length === 0 && (
        <DecisionEmptyState title="No match is available in the preview data">
          <p>
            No {params.serviceType} provider is listed
            {params.category ? ` for ${params.category}` : ''} near ZIP {params.zipcode} in the
            preview data. Try another service type or item category.
          </p>
          <div className="decision-actions decision-actions--centered">
            <button
              className="decision-button"
              type="button"
              onClick={() => void navigate({ to: '/decision/goal' })}
            >
              Back to decide
            </button>
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={() => void navigate({ to: '/' })}
            >
              Start over
            </button>
          </div>
        </DecisionEmptyState>
      )}

      {!loading && !error && shown.length > 0 && (
        <>
          {grouped.free.length === 0 && params.serviceType === 'repair' && (
            <section className="result-group-empty" aria-labelledby="free-heading">
              <h2 id="free-heading">Free options</h2>
              <p>
                No free repair option is confirmed in the current preview data. We will not label an
                unknown price as free.
              </p>
            </section>
          )}
          {grouped.free.length > 0 && (
            <ResultCards
              heading="Free options"
              headingId="free-options-heading"
              results={cardResults(grouped.free)}
              onSelect={(result) =>
                viewOption(grouped.free.find((option) => option.id === result.id)!)
              }
            />
          )}
          {grouped.paid.length > 0 && (
            <ResultCards
              heading="Paid options"
              headingId="paid-options-heading"
              results={cardResults(grouped.paid)}
              onSelect={(result) =>
                viewOption(grouped.paid.find((option) => option.id === result.id)!)
              }
            />
          )}
          {grouped.unknown.length > 0 && (
            <ResultCards
              heading="Cost to confirm"
              headingId="unknown-cost-options-heading"
              results={cardResults(grouped.unknown)}
              onSelect={(result) =>
                viewOption(grouped.unknown.find((option) => option.id === result.id)!)
              }
            />
          )}
          {!allShown && (
            <button
              className="decision-button decision-button--secondary decision-show-more"
              type="button"
              onClick={() =>
                setShownCount((count) => Math.min(count + FIRST_PAGE_SIZE, options.length))
              }
            >
              Show more
            </button>
          )}
        </>
      )}
    </DecisionLayout>
  );
}
