import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
  type CostGroup,
  type RepairOption,
  type ValidSearchParams,
} from '../decision';
import MapView from '../components/MapView';
import MapLegend from '../components/MapLegend';
import ViewSwitch, { type ResultsView } from '../components/ViewSwitch';
import { COST_GROUP_WORDS, MARKER_COLORS, MARKER_LABELS } from '../lib/types';
import { getLocations } from '../lib/api';

export const Route = createFileRoute('/search')({
  validateSearch: (search) => parseSearchParams(search),
  component: SearchPage,
});

/** The /search page shows the first 10 matching providers. */
const FIRST_PAGE_SIZE = 10;

type CostFilter = 'all' | CostGroup;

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
  // S13.1: the LIST / MAP switch (S4.9, decision 47), the same wiring
  // as /results — LIST is the default, MAP shows the map with the
  // same list beside it (desktop) or above it (mobile).
  const [view, setView] = useState<ResultsView>('list');
  // S4.4: the picked provider, shared by the list and the map. The
  // list and the map both read the one filtered set, in one order;
  // the pick is a location id, so the two sides match by id, not by
  // row.
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(null);
  // The legend (S4.7) filters the map and the list to one cost group,
  // with counts from the full set — the same rule as /results and
  // /explore, so the legend, the markers, and the list always agree.
  const [costFilter, setCostFilter] = useState<CostFilter>('all');
  // S9.1 — Desktop (wider than 768px): at desktop width MAP view is
  // list left, map right, with no sheet. The breakpoint lives here
  // and in decision.css (`@media (width >= 769px)`); the two must
  // match.
  const [isDesktop, setIsDesktop] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 769px)').matches,
  );
  const mapAreaRef = useRef<HTMLDivElement>(null);
  // The map area fills the viewport below the header, the utility bar,
  // and the switch — its height is measured, not guessed.
  const [mapAreaHeight, setMapAreaHeight] = useState<number | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 769px)');
    const onChange = () => setIsDesktop(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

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

  // Measure the map area in MAP view on mobile: viewport height less
  // everything above it. Layout effect, so the map mounts at its final
  // height and the map never sees a half-measured container. At
  // desktop width the split map column sizes itself from CSS, so no
  // measurement runs there.
  useLayoutEffect(() => {
    if (view !== 'map' || isDesktop) {
      setMapAreaHeight(null);
      return;
    }
    const measure = () => {
      const top = mapAreaRef.current?.getBoundingClientRect().top ?? 0;
      setMapAreaHeight(Math.max(320, window.innerHeight - top));
    };
    measure();
    const settle = window.setTimeout(measure, 300);
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener('resize', measure);
    };
  }, [view, isDesktop]);

  // The cost filter narrows the one fetched set; the groups, the
  // markers, and SHOW MORE all slice what is left. A new filter
  // starts the list back at the first 10.
  const filteredOptions = useMemo(
    () => options.filter((option) => costFilter === 'all' || option.costGroup === costFilter),
    [costFilter, options],
  );
  const selectedOption = filteredOptions.find(
    (option) => option.locationId === selectedLocationId,
  );

  // S4.4: a pick that leaves the list (cost filter changed) is cleared,
  // so no marker or card stays highlighted for a provider that is gone.
  useEffect(() => {
    if (selectedLocationId !== null && !selectedOption) {
      setSelectedLocationId(null);
    }
  }, [selectedLocationId, selectedOption]);

  const viewOption = (option: RepairOption) => {
    void navigate({ to: '/options/$optionId', params: { optionId: option.id } });
  };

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
  const applyCostFilter = (filter: CostFilter) => {
    setCostFilter(filter);
    setShownCount(FIRST_PAGE_SIZE);
  };
  // SHOW MORE (S1.3): first paint shows at most 10; each tap loads the
  // next 10 from the already-fetched set (client-side slicing — the API
  // returns the whole filtered set, capped at 100). Appending below keeps
  // the reader's place; nothing scrolls back to the top.
  const shown = filteredOptions.slice(0, shownCount);
  const allShown = shown.length >= filteredOptions.length;
  const grouped = {
    free: shown.filter((option) => option.costGroup === 'free'),
    paid: shown.filter((option) => option.costGroup === 'paid'),
    unknown: shown.filter((option) => option.costGroup === 'unknown'),
  };
  // Legend counts (S4.7) come from the full set, before the cost
  // filter, so every entry shows the providers it would show — the
  // same rule as /results and /explore. The displayed groups above
  // stay filtered.
  const groupedAll = {
    free: options.filter((option) => option.costGroup === 'free'),
    paid: options.filter((option) => option.costGroup === 'paid'),
    unknown: options.filter((option) => option.costGroup === 'unknown'),
  };
  const displayTotal = costFilter === 'all' ? total : filteredOptions.length;
  const searchContext = `Near ZIP ${params.zipcode}, within ${params.radius} ${
    params.radius === 1 ? 'mile' : 'miles'
  }${params.category ? `, for ${params.category}` : ', for all item types'}.`;

  // S4.4: pick a provider from either side. In LIST view "Show on map"
  // opens MAP view, because the marker lives on the map; in MAP view
  // the map is already beside (desktop) or above (mobile) the list,
  // so the pick only highlights. A marker pick for a provider past
  // SHOW MORE expands the list to include its row first, then scrolls
  // to that row and focuses it.
  const selectOption = (option: RepairOption, source: 'list' | 'map') => {
    setSelectedLocationId(option.locationId);
    if (source === 'list') {
      if (view === 'list') setView('map');
    } else {
      const index = filteredOptions.findIndex(
        (candidate) => candidate.locationId === option.locationId,
      );
      if (index >= shownCount) {
        setShownCount(Math.ceil((index + 1) / FIRST_PAGE_SIZE) * FIRST_PAGE_SIZE);
      }
      window.setTimeout(() => {
        const row = document.querySelector<HTMLElement>(
          `[data-result-id="${option.id}"]`,
        );
        row?.scrollIntoView({ behavior: 'auto', block: 'start' });
        row?.focus({ preventScroll: true });
      }, 60);
    }
  };

  // The one marker set: the same providers the list shows, in the same
  // order, in the same slice (the shown rows, not the whole filtered
  // set — the same-slice rule), the same colours by cost group (S4.7),
  // so a marker never disagrees with the card beside it. Unknown cost
  // is grey "Cost to confirm", never blue. The map itself clusters
  // natively (radius 50, max zoom 14); the list is rendered beside
  // the map, never inside it, so the list still shows every provider
  // when the map fails to load.
  const mapLocations = shown.map((option) => ({
    id: option.locationId,
    lat: option.coordinates.lat,
    lng: option.coordinates.lng,
    type:
      option.costGroup === 'free'
        ? 'community'
        : option.costGroup === 'paid'
          ? 'professional'
          : 'unknown',
    name: option.name,
    service: `${option.optionType}, ${COST_GROUP_WORDS[option.costGroup] ?? 'cost to confirm'}`,
    address: option.address,
  }));

  const handleMarkerClick = (locationId: number) => {
    const option = filteredOptions.find((candidate) => candidate.locationId === locationId);
    if (option) selectOption(option, 'map');
  };

  // Cluster activation at the maximum zoom (plan §3.2, S11.2): the
  // cluster cannot expand further, so focus moves to the first list
  // entry in that cluster — selecting it from the map, which scrolls
  // to its row and focuses it.
  const handleClusterFocusFirst = (locationIds: number[]) => {
    const option = filteredOptions.find(
      (candidate) => candidate.locationId === locationIds[0],
    );
    if (option) selectOption(option, 'map');
  };

  const legendCategories = (
    [
      ['free', 'community'],
      ['paid', 'professional'],
      ['unknown', 'unknown'],
    ] as const
  )
    .map(([group, type]) => {
      const count = groupedAll[group].length;
      if (count === 0) return null;
      return {
        key: group,
        color: MARKER_COLORS[type] ?? MARKER_COLORS.default,
        label: MARKER_LABELS[type] ?? group,
        count,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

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

  // The list itself, one rendering used in both views: the same
  // response, the same order, the same FREE / PAID grouping — in LIST
  // view in the page flow, in MAP view beside the map (desktop) or
  // below it (mobile). The legend and SHOW MORE travel with it, so
  // the map view holds the same list, not a second copy of the data.
  const listBody = (
    <div id="search-results-list" tabIndex={-1}>
      {/* S5.4: with no category the search is unfiltered — the page
        says so here, and every card carries the unconfirmed note, so
        no provider is presented as a match for the item. */}
      {params.category === undefined && (
        <p className="acceptance-warning" role="note">
          <strong>No item category was given:</strong> these results are not filtered by what
          each place takes, so a place listed here may not take your item — not confirmed, call
          first before you go.
        </p>
      )}

      {/* S5.1: on a reuse search the eight reuse ways come first, with
        honest counts — including the empty state below, where every
        way reads as no providers. */}
      {params.serviceType === 'reuse' && <ReuseCoverage options={options} />}

      {/* Legend (S4.7): the same filter as the cost groups below —
        clicking an entry filters the map and the list to that cost
        group, with counts from the full set. */}
      <MapLegend
        categories={legendCategories}
        activeKey={costFilter === 'all' ? null : costFilter}
        onSelect={(key) => applyCostFilter(key === null ? 'all' : (key as CostFilter))}
        inFlow
      />

      {grouped.free.length === 0 && params.serviceType === 'repair' && costFilter === 'all' && (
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
          selectedId={selectedOption?.id}
          onHighlight={(result) => {
            const option = grouped.free.find((candidate) => candidate.id === result.id);
            if (option) selectOption(option, 'list');
          }}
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
          selectedId={selectedOption?.id}
          onHighlight={(result) => {
            const option = grouped.paid.find((candidate) => candidate.id === result.id);
            if (option) selectOption(option, 'list');
          }}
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
          selectedId={selectedOption?.id}
          onHighlight={(result) => {
            const option = grouped.unknown.find((candidate) => candidate.id === result.id);
            if (option) selectOption(option, 'list');
          }}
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
            setShownCount((count) => Math.min(count + FIRST_PAGE_SIZE, filteredOptions.length))
          }
        >
          Show more
        </button>
      )}
    </div>
  );

  const hasResults = !loading && !error && shown.length > 0;
  // The switch stays even when the cost filter empties the list, so
  // the visitor can always get back to LIST view; the list branches
  // below stay gated on hasResults.
  const showSwitch = !loading && !error && options.length > 0;

  return (
    <DecisionLayout
      mainClassName={`decision-main--wide${view === 'map' && isDesktop ? ' decision-main--split' : ''}`}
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
        {displayTotal > FIRST_PAGE_SIZE && !allShown
          ? ` Showing the first ${shown.length} of ${displayTotal} matching providers.`
          : ''}
        {displayTotal > FIRST_PAGE_SIZE && allShown
          ? ` Showing all ${displayTotal} matching providers.`
          : ''}
        {` Unknown details stay clearly marked.`}
      </div>

      {showSwitch && <ViewSwitch view={view} onChange={setView} />}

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
      {!loading && !error && options.length > 0 && filteredOptions.length === 0 && (
        <DecisionEmptyState
          title="No options match this filter"
          actionLabel="Show all options"
          onAction={() => applyCostFilter('all')}
        >
          <p>Try another cost group. Your search will not change.</p>
        </DecisionEmptyState>
      )}

      {view === 'list' && hasResults && listBody}

      {view === 'map' && hasResults && isDesktop && (
        <div className="results-desktop-split">
          {/* S11.4, plan §7: the map precedes the list in Tab order,
            as on /results — the list keeps its place on the left by
            grid `order` (decision.css), so only the DOM order changed,
            not the visual layout. */}
          <div className="results-desktop-split__map">
            <MapView
              className="results-mapview__canvas"
              locations={mapLocations}
              mapLabel="Map of providers that match your search. The list beside it has the same providers in text."
              selectedLocationId={selectedLocationId}
              onMarkerClick={handleMarkerClick}
              onClusterFocusFirst={handleClusterFocusFirst}
            />
          </div>
          <div className="results-desktop-split__list">{listBody}</div>
        </div>
      )}

      {view === 'map' && hasResults && !isDesktop && (
        <div className="results-mapview">
          {/* Skip link (S4.6): the map holds the markers before the
            list in Tab order, so a keyboard user meets this first —
            one Tab, Enter, and focus is on the results list. */}
          <a
            className="skip-to-list-link"
            href="#search-results-list"
            onClick={(event) => {
              event.preventDefault();
              const list = document.getElementById('search-results-list');
              list?.scrollIntoView({ behavior: 'auto', block: 'start' });
              list?.focus({ preventScroll: true });
            }}
          >
            Skip to results list
          </a>
          <div
            className="results-mapview__map"
            ref={mapAreaRef}
            style={mapAreaHeight !== null ? { height: `${mapAreaHeight}px` } : undefined}
          >
            {mapAreaHeight !== null && (
              <MapView
                className="results-mapview__canvas"
                locations={mapLocations}
                mapLabel="Map of providers that match your search. The list below has the same providers in text."
                selectedLocationId={selectedLocationId}
                onMarkerClick={handleMarkerClick}
                onClusterFocusFirst={handleClusterFocusFirst}
              />
            )}
          </div>
          {listBody}
        </div>
      )}
    </DecisionLayout>
  );
}
