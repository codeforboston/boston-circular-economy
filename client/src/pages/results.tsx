import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  adaptRepairOptions,
  DecisionEmptyState,
  DecisionLayout,
  firstIncompleteRoute,
  goalPresentation,
  itemCategory,
  optionFacts,
  resultQueriesForGoal,
  ResultCards,
  resultSummaryLine,
  RecycleCoverage,
  ReuseCoverage,
  reuseActivitySentence,
  useJourneyState,
  type CostGroup,
  type RepairOption,
} from '../decision';
import MapView from '../components/MapView';
import MapLegend from '../components/MapLegend';
import ResultsSheet from '../components/ResultsSheet';
import ViewSwitch, { type ResultsView } from '../components/ViewSwitch';
import { COST_GROUP_WORDS, MARKER_COLORS, MARKER_LABELS } from '../lib/types';
import { getLocations } from '../lib/api';

export const Route = createFileRoute('/results')({ component: ResultsPage });

type CostFilter = 'all' | CostGroup;
type Chip = 'all' | 'free' | 'paid';

/** SHOW MORE loads ten at a time — the S1.3 rule for /search, kept
 * here so the two results pages count the same way (provisional
 * against the redesign's five-at-a-time; see the S4.9 entry). */
const PAGE_SIZE = 10;

function ResultsPage() {
  const navigate = useNavigate();
  const journey = useJourneyState();
  const [options, setOptions] = useState<RepairOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [costFilter, setCostFilter] = useState<CostFilter>('all');
  // S4.9 (decision 47): LIST is the default — no map — and MAP shows
  // the map as the background with the results sheet over it.
  const [view, setView] = useState<ResultsView>('list');
  // S10.1 back-to-results: restore the shown count saved when leaving
  // for a detail page, so the same rows are visible on return.
  const readRestoredCount = (): number | null => {
    try {
      const raw = window.sessionStorage.getItem('results-shown-count');
      const parsed = raw === null ? null : Number(raw);
      return parsed !== null && Number.isFinite(parsed) && parsed >= PAGE_SIZE ? parsed : null;
    } catch {
      return null;
    }
  };
  // Set once, on the first render: the restored count, if this mount is
  // a return from a detail page (null on a fresh visit). The load-reset
  // below reads it, so the first load after a return keeps the count.
  const restoredCountRef = useRef<number | null>(null);
  if (restoredCountRef.current === null) {
    restoredCountRef.current = readRestoredCount();
  }
  const [shownCount, setShownCount] = useState(() => restoredCountRef.current ?? PAGE_SIZE);
  const [activeChip, setActiveChip] = useState<Chip>('all');
  // S4.4: the picked provider, shared by the list and the map. The list
  // and the map both read `filteredOptions` (one response, one order);
  // the pick is a location id, so the two sides match by id, not by row.
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(null);
  // True once a ZIP-centred fetch succeeded, so the page can say what
  // the distances are based on. A city name has no centroid, so it
  // keeps the plain list and the honest note (S3.1 city fallback).
  const [zipDistances, setZipDistances] = useState(false);
  const presentation = goalPresentation(journey.goal);
  const switchButtonRef = useRef<HTMLButtonElement | null>(null);
  const mapAreaRef = useRef<HTMLDivElement>(null);
  // The map area fills the viewport below the header, the utility bar,
  // and the switch — its height is measured, not guessed, so the sheet
  // (a percentage of this area) can never cover the header.
  const [mapAreaHeight, setMapAreaHeight] = useState<number | null>(null);
  // S9.1 — Desktop (wider than 768px; page-redesigns.md "Desktop"): at
  // desktop width MAP view is list left, map right, with no sheet.
  // The sheet is a mobile pattern. The breakpoint lives here and in
  // decision.css (`@media (width >= 769px)`); the two must match.
  const [isDesktop, setIsDesktop] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 769px)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(min-width: 769px)');
    const onChange = () => setIsDesktop(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // S10.1 back-to-results: the shown-count initializer above already
  // read the saved value during render — clear the key on mount so a
  // later fresh visit starts at the page size.
  useEffect(() => {
    try {
      window.sessionStorage.removeItem('results-shown-count');
    } catch {
      // Storage unavailable — nothing to clear.
    }
  }, []);

  useEffect(() => {
    const incompleteRoute = firstIncompleteRoute(journey);
    if (incompleteRoute) {
      void navigate({ to: incompleteRoute, replace: true });
      return;
    }

    // One store read for the whole goal (S8.14): the goal's activity
    // list goes in a single call, `all=true` so the read returns the
    // whole set — the old per-activity calls each stopped at the API
    // maximum, which starved a goal whose set ran past it, and the
    // client-side dedupe of the overlapping responses goes away with
    // them. The page caps the list at 100 relevant locations, as the
    // notice below says, applied here, after the adapter orders it
    // (S3.1 rule).
    const activities = resultQueriesForGoal(journey.goal)
      .map((query) => query.activity)
      .join(',');
    const zip = /^\d{5}$/.test(journey.locationInput.trim())
      ? journey.locationInput.trim()
      : undefined;

    let cancelled = false;
    const load = async () => {
      try {
        let response;
        let usedZip = false;
        if (zip) {
          try {
            // S3.1: the travel step's ZIP is geocoded server-side
            // (S1.2 centroid table); no radius is sent, so the server
            // works out distances and orders nearest first without
            // filtering — the willing distance orders client-side.
            response = await getLocations({ activity: activities, zipcode: zip, all: true });
            usedZip = true;
          } catch {
            // A ZIP the listings do not cover (or any distance-fetch
            // failure) falls back to the plain list, without distances.
            response = await getLocations({ activity: activities, all: true });
          }
        } else {
          response = await getLocations({ activity: activities, all: true });
        }
        if (cancelled) return;
        setZipDistances(usedZip);
        setOptions(adaptRepairOptions(response.data, journey).slice(0, 100));
      } catch {
        if (!cancelled) setError('We could not load preview listings right now.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [journey, navigate]);

  const filteredOptions = useMemo(
    () => options.filter((option) => costFilter === 'all' || option.costGroup === costFilter),
    [costFilter, options],
  );
  // SHOW MORE slices the one filtered list; the FREE / PAID groups
  // below are groups of what is shown, in the same order.
  const shownOptions = useMemo(
    () => filteredOptions.slice(0, shownCount),
    [filteredOptions, shownCount],
  );
  const grouped = {
    free: shownOptions.filter((option) => option.costGroup === 'free'),
    paid: shownOptions.filter((option) => option.costGroup === 'paid'),
    unknown: shownOptions.filter((option) => option.costGroup === 'unknown'),
  };
  const groupedFull = {
    free: filteredOptions.filter((option) => option.costGroup === 'free'),
    paid: filteredOptions.filter((option) => option.costGroup === 'paid'),
    unknown: filteredOptions.filter((option) => option.costGroup === 'unknown'),
  };
  // Legend counts (S4.7) come from the full set, before the cost
  // filter, so every entry shows the providers it would show — the
  // same rule as Explore. The displayed groups above stay filtered.
  const groupedAll = {
    free: options.filter((option) => option.costGroup === 'free'),
    paid: options.filter((option) => option.costGroup === 'paid'),
    unknown: options.filter((option) => option.costGroup === 'unknown'),
  };
  const selectedItems = journey.items.map((item) => item.type).join(', ');
  // S5.4: an item with no category ("Other item") is not filtered —
  // the results can include providers that do not take it — so the
  // page says so and every card carries the unconfirmed note.
  const hasUncategorisedItem = journey.items.some(
    (item) => itemCategory(item.type) === null,
  );
  const selectedOption = filteredOptions.find(
    (option) => option.locationId === selectedLocationId,
  );
  const countText =
    shownCount >= filteredOptions.length
      ? `Showing all ${filteredOptions.length} matching providers`
      : `Showing the first ${shownOptions.length} of ${filteredOptions.length} matching providers`;

  // A new filter, or a new load, starts the list back at the first 10 —
  // except the first load after a return from a detail page, which keeps
  // the restored count (S10.1). Without the exception the mount below
  // wipes the restore: the options arrive after the mount, the effect
  // fires on that load, and the count falls back to 10. A filter change
  // still resets at once, even while a restore is pending.
  const prevCostFilterRef = useRef(costFilter);
  useEffect(() => {
    const filterChanged = prevCostFilterRef.current !== costFilter;
    prevCostFilterRef.current = costFilter;
    if (filterChanged) {
      setShownCount(PAGE_SIZE);
      return;
    }
    if (restoredCountRef.current !== null) {
      if (options.length > 0) restoredCountRef.current = null;
      return;
    }
    setShownCount(PAGE_SIZE);
  }, [costFilter, options]);

  // S4.4: a pick that leaves the list (cost filter changed) is cleared,
  // so no marker or card stays highlighted for a provider that is gone.
  useEffect(() => {
    if (selectedLocationId !== null && !selectedOption) {
      setSelectedLocationId(null);
    }
  }, [selectedLocationId, selectedOption]);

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

  const viewOption = (option: RepairOption) => {
    // S10.1 back-to-results: save the scroll place and the shown count
    // before leaving for the detail page, so the return restores both.
    try {
      window.sessionStorage.setItem('results-scroll-y', String(window.scrollY));
      window.sessionStorage.setItem('results-shown-count', String(shownCount));
    } catch {
      // Storage unavailable — the return starts at the top.
    }
    void navigate({ to: '/options/$optionId', params: { optionId: option.id } });
  };

  // S4.4: pick a provider from either side. In LIST view "Show on map"
  // opens MAP view, because the marker lives on the map; in MAP view
  // the map is already beside (desktop) or behind (mobile) the list,
  // so the pick only highlights. A marker pick for a provider past
  // SHOW MORE expands the list to include its row first, then scrolls
  // to that row — in the sheet on mobile, in the page on desktop.
  const selectOption = (option: RepairOption, source: 'list' | 'map') => {
    setSelectedLocationId(option.locationId);
    if (source === 'list') {
      if (view === 'list') setView('map');
    } else {
      const index = filteredOptions.findIndex(
        (candidate) => candidate.locationId === option.locationId,
      );
      if (index >= shownCount) {
        setShownCount(Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE);
      }
      window.setTimeout(() => {
        // block:'start' puts the picked row's top at the top of the
        // list — at peek the sheet's list area is only ~30px tall, so
        // 'nearest' would align the row's bottom edge instead and hide
        // its name. The tap does not expand the sheet: the visitor
        // chose the height, and the row's top is what shows.
        // Focus moves to the row as well (plan §7): selecting a
        // marker moves focus to its list entry. The article is
        // tabIndex -1, so it takes script focus without joining the
        // Tab order.
        const row = document.querySelector<HTMLElement>(
          `[data-result-id="${option.id}"]`,
        );
        row?.scrollIntoView({ behavior: 'auto', block: 'start' });
        row?.focus({ preventScroll: true });
      }, 60);
    }
  };

  // The one marker set, shared by the mobile sheet map and the desktop
  // split map: the same providers the list shows, in the same order,
  // in the same slice (the shown rows, not the whole filtered set —
  // plan §3.3 same-slice rule), the same colours by cost group
  // (S4.7), so a marker never disagrees with the card beside it.
  // Unknown cost is grey "Cost to confirm", never blue.
  const mapLocations = shownOptions.map((option) => ({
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

  // The "Refine this list" controls, shared by LIST view and the
  // desktop MAP split: the split shows the same list as LIST, so it
  // carries the same cost filter. The mobile sheet keeps listBody
  // only, as before.
  const refineControls = (
    <section className="result-controls" aria-labelledby="refine-results-heading">
      <div>
        <h2 id="refine-results-heading">Refine this list</h2>
        <label>
          Cost information
          <select
            value={costFilter}
            onChange={(event) => setCostFilter(event.target.value as CostFilter)}
          >
            <option value="all">All cost groups</option>
            <option value="free">Confirmed free</option>
            <option value="paid">Paid</option>
            <option value="unknown">Cost to confirm</option>
          </select>
        </label>
      </div>
    </section>
  );

  // The chip row (decision 47) navigates the sections inside the
  // decided set — it adds no filter. ALL returns to the top of the
  // list; FREE / PAID jump to their heading, loading more first when
  // the section sits past SHOW MORE.
  const jumpToChip = (chip: Chip) => {
    setActiveChip(chip);
    if (chip === 'all') {
      document
        .querySelector('.results-sheet__content')
        ?.scrollTo({ top: 0, behavior: 'auto' });
      document.querySelector('#result-count-line')?.scrollIntoView({ behavior: 'auto' });
      return;
    }
    const group = chip === 'free' ? groupedFull.free : groupedFull.paid;
    if (group.length === 0) return;
    const headingId = chip === 'free' ? 'free-options-heading' : 'paid-options-heading';
    const firstIndex = filteredOptions.findIndex(
      (candidate) => candidate.id === group[0].id,
    );
    if (firstIndex >= shownCount) {
      setShownCount(Math.ceil((firstIndex + 1) / PAGE_SIZE) * PAGE_SIZE);
    }
    window.setTimeout(() => {
      document.getElementById(headingId)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 60);
  };

  const cardResults = (group: RepairOption[]) =>
    group.map((option) => {
      // S5.1: on a reuse page each card says what the place does, in
      // plain words, after the accepted-items line.
      const activitySentence =
        journey.goal === 'reuse' ? reuseActivitySentence(option.activities) : undefined;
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

  // The list itself, one rendering used in both views: the same
  // response, the same order, the same FREE / PAID grouping — in LIST
  // view in the page flow, in MAP view inside the sheet. The chip row,
  // the legend, and SHOW MORE travel with it, so the sheet holds the
  // same list, not a second copy of the data.
  const listBody = (
    <>
      {/* S5.4: with an uncategorised item the results are unfiltered —
        the page says so here, and every card carries the unconfirmed
        note, so no provider is presented as a match for the item. */}
      {hasUncategorisedItem && (
        <p className="acceptance-warning" role="note">
          <strong>Your item has no category:</strong> these results are not filtered by what
          each place takes, so a place listed here may not take your item — not confirmed, call
          first before you go.
        </p>
      )}
      {/* S5.1: on a reuse page the eight reuse ways come first, with
        honest counts — the list is shared by LIST view and the MAP
        sheet, so both show it. */}
      {journey.goal === 'reuse' && <ReuseCoverage options={options} />}
      {/* S5.2: on a recycle page the recycling coverage comes first —
        what the data accepts and what it does not, per item. Today
        the data holds no recycling providers, so this section states
        the gap; when providers land in the data it counts them. */}
      {journey.goal === 'recycle' && <RecycleCoverage options={options} />}
      <p className="result-summary-line">
        {resultSummaryLine(journey)}{' '}
        <button
          type="button"
          className="decision-text-button result-summary-edit"
          onClick={() => void navigate({ to: '/decision/travel' })}
        >
          Edit search
        </button>
      </p>
      <p className="result-count-line" id="result-count-line" aria-live="polite">
        {countText}
      </p>
      <div className="result-chips" role="group" aria-label="Jump to a section">
        {(
          [
            ['all', 'All'],
            ['free', 'Free'],
            ['paid', 'Paid'],
          ] as const
        ).map(([chip, label]) => {
          const groupCount =
            chip === 'all'
              ? filteredOptions.length
              : chip === 'free'
                ? groupedFull.free.length
                : groupedFull.paid.length;
          return (
            <button
              key={chip}
              type="button"
              className="result-chip"
              aria-pressed={activeChip === chip}
              disabled={groupCount === 0}
              onClick={() => jumpToChip(chip)}
            >
              {label}
            </button>
          );
        })}
      </div>
      {/* Legend (S4.7): the same filter as the "Cost information"
        select above — clicking an entry filters the map and the list
        to that cost group, with counts from the full set. */}
      <MapLegend
        categories={legendCategories}
        activeKey={costFilter === 'all' ? null : costFilter}
        onSelect={(key) => setCostFilter(key === null ? 'all' : (key as CostFilter))}
        inFlow
      />
      {journey.goal === 'repair' && costFilter === 'all' && groupedFull.free.length === 0 && (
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
          heading={
            journey.goal === 'repair'
              ? 'Cost to confirm'
              : `${presentation.optionNoun} options — cost to confirm`
          }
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
      {shownCount < filteredOptions.length && (
        <button
          type="button"
          className="decision-button decision-button--secondary decision-show-more"
          onClick={() => setShownCount((count) => count + PAGE_SIZE)}
        >
          Show more
        </button>
      )}
    </>
  );

  const hasResults = !loading && !error && options.length > 0 && filteredOptions.length > 0;
  // The switch stays even when the cost filter empties the list, so
  // the visitor can always get back to LIST view; the list branches
  // above stay gated on hasResults.
  const showSwitch = !loading && !error && options.length > 0;

  return (
    <DecisionLayout
      mainClassName={`decision-main--wide${view === 'map' && !isDesktop ? ' decision-main--mapview' : ''}${view === 'map' && isDesktop ? ' decision-main--split' : ''}`}
      onBack={() => void navigate({ to: '/decision/travel' })}
      backLabel="Back to travel preferences"
      restoreScrollKey="results-scroll-y"
    >
      {(view === 'list' || isDesktop) && (
        <>
          <p className="decision-kicker">
            {presentation.optionNoun} options for {selectedItems || 'your items'}
          </p>
          <h1 className="decision-title">{presentation.resultTitle}</h1>
          <p className="decision-intro">
            This is a list-first preview. Contact each provider to confirm your exact item, price,
            timing, registration needs, and availability before making a trip.
          </p>
          <div className="preview-notice" role="note">
            <strong>Preview data:</strong> Listings are not endorsements. Results are capped at 100
            relevant locations.{' '}
            {zipDistances ? (
              <>
                Distances are straight-line distances from the centre of your ZIP, nearest first
                inside each cost group.
                {journey.willingDistance !== undefined
                  ? ` Providers within ${journey.willingDistance} ${journey.willingDistance === 1 ? 'mile' : 'miles'} come first; farther ones still appear below them.`
                  : ''}{' '}
                Unknown details stay clearly marked.
              </>
            ) : (
              'Distance cannot yet be calculated from your ZIP or city, and unknown details stay clearly marked.'
            )}
          </div>
        </>
      )}

      {showSwitch && (
        <ViewSwitch
          view={view}
          onChange={setView}
          checkedButtonRef={(el) => {
            switchButtonRef.current = el;
          }}
        />
      )}

      {loading && (
        <div className="decision-loading" role="status">
          Loading {presentation.optionNoun} options…
        </div>
      )}
      {error && (
        <DecisionEmptyState
          title="The listings did not load"
          actionLabel="Try again"
          onAction={() => window.location.reload()}
        >
          <p>{error} Your answers are still saved for this browser session.</p>
        </DecisionEmptyState>
      )}
      {!loading && !error && options.length === 0 && (
        <DecisionEmptyState title={presentation.noMatchTitle}>
          <p>
            Your answers are saved. Try changing the item description or choose another circular
            path.
          </p>
          {hasUncategorisedItem && (
            <p className="acceptance-warning" role="note">
              <strong>Your item has no category:</strong> these results are not filtered by what
              each place takes, so a place listed here may not take your item — not confirmed,
              call first before you go.
            </p>
          )}
          {/* S5.1: even with no match, the reuse ways are listed so the
            visitor sees what was looked for and what the data lacks. */}
          {journey.goal === 'reuse' && <ReuseCoverage options={options} />}
          {/* S5.2: even with no match, the recycling coverage is
            listed so the visitor sees what was looked for, what the
            data lacks, and the nearest real action — repair or reuse
            for the same items — instead of an empty page. */}
          {journey.goal === 'recycle' && <RecycleCoverage options={options} />}
          <div className="decision-actions decision-actions--centered">
            <button
              className="decision-button"
              type="button"
              onClick={() => void navigate({ to: '/decision/items' })}
            >
              Change items
            </button>
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={() => void navigate({ to: '/decision/goal' })}
            >
              Choose another goal
            </button>
          </div>
        </DecisionEmptyState>
      )}
      {!loading && !error && options.length > 0 && filteredOptions.length === 0 && (
        <DecisionEmptyState
          title="No options match this filter"
          actionLabel="Show all options"
          onAction={() => setCostFilter('all')}
        >
          <p>Try another cost group. Your earlier answers will not change.</p>
        </DecisionEmptyState>
      )}

      {view === 'list' && hasResults && (
        <>
          {refineControls}
          {listBody}
        </>
      )}

      {view === 'map' && hasResults && isDesktop && (
        <div className="results-desktop-split">
          {/* S11.4, plan §7: the map precedes the list in Tab order,
            as on /explore — the list keeps its place on the left by
            grid `order` (decision.css), so only the DOM order changed,
            not the visual layout. The page heading sits above the
            split either way; the count line lives in the list, so it
            still follows the map in Tab order — that much of the
            plan's order is not met on this page, and the backlog says
            so. */}
          <div className="results-desktop-split__map">
            <MapView
              className="results-mapview__canvas"
              locations={mapLocations}
              mapLabel="Map of providers that match your answers. The list beside it has the same providers in text."
              selectedLocationId={selectedLocationId}
              onMarkerClick={handleMarkerClick}
              onClusterFocusFirst={handleClusterFocusFirst}
            />
          </div>
          <div className="results-desktop-split__list">
            {refineControls}
            {listBody}
          </div>
        </div>
      )}

      {view === 'map' && hasResults && !isDesktop && (
        <div className="results-mapview">
          {/* Skip link (S4.6): the map holds the markers before the
            sheet in Tab order, so a keyboard user meets this first —
            one Tab, Enter, and focus is on the sheet's count line. */}
          <a
            className="skip-to-list-link"
            href="#results-sheet"
            onClick={(event) => {
              event.preventDefault();
              document
                .querySelector<HTMLElement>('.results-sheet__count')
                ?.focus({ preventScroll: true });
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
                mapLabel="Map of providers that match your answers. The list in the sheet below has the same providers in text."
                selectedLocationId={selectedLocationId}
                onMarkerClick={handleMarkerClick}
                onClusterFocusFirst={handleClusterFocusFirst}
              />
            )}
            <ResultsSheet
              countText={countText}
              onEscapeToSwitch={() => switchButtonRef.current?.focus()}
            >
              {listBody}
            </ResultsSheet>
          </div>
        </div>
      )}

    </DecisionLayout>
  );
}
