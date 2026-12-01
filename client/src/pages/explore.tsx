import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback, useEffect } from 'react';
import { MARKER_COLORS, MARKER_LABELS, serviceText } from '../lib/types';
import MapView from '../components/MapView';
import MapLegend from '../components/MapLegend';
import LocationDetail from '../components/LocationDetail';
import ActivityLogForm from '../components/ActivityLogForm';
import ExploreSidebar from '../components/ExploreSidebar';
import { useExploreLocations } from '../hooks/useExploreLocations';
import '../styles/forms.css';
import './Explore.css';

export const Route = createFileRoute('/explore')({
  component: ExplorePage,
});

function ExplorePage() {
  const navigate = useNavigate();
  const hook = useExploreLocations();

  // Shared selection, marker → list (plan §3.3): a marker pick
  // highlights the list entry and moves focus to it — focus moves
  // only when the user activates the marker (or a card), never on
  // hover. The card is already focusable (role="button", tabIndex 0),
  // so this focuses the card itself. A card click focuses the same
  // card, which is a no-op — the pick already has focus.
  // The selector names the card (S11.4): the marker button carries
  // the same data-location-id, and since the map precedes the list in
  // DOM order a bare attribute selector would find the marker first
  // and focus it — a no-op that strands focus on the map.
  useEffect(() => {
    if (hook.selectedId === null) return;
    document
      .querySelector<HTMLElement>(`.location-card[data-location-id="${hook.selectedId}"]`)
      ?.focus({ preventScroll: false });
  }, [hook.selectedId]);

  // Cluster activation at the maximum zoom (plan §3.2, S11.2): the
  // cluster cannot expand further, so focus moves to the first list
  // entry in that cluster. Selecting it opens its detail, as any
  // selection does, and the effect above focuses its card.
  const handleClusterFocusFirst = useCallback(
    (locationIds: number[]) => {
      const firstId = locationIds[0];
      if (firstId !== undefined) hook.handleMarkerClick(firstId);
    },
    // handleMarkerClick is a stable useCallback in the hook; the hook
    // object itself is rebuilt every render, so it must not be a dep.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hook.handleMarkerClick],
  );

  return (
    <div className="explore-page">
      {/* Skip link (S4.6, S11.4): the map precedes the list in Tab
        order, and this lands focus on the map region itself — one Tab,
        Enter, and focus is on the map. The list stays fully tabbable
        after the map; the link is a shortcut past the header nav, not
        a replacement for it. */}
      <a
        className="skip-to-map-link"
        href="#explore-map"
        onClick={(event) => {
          event.preventDefault();
          const container = document.querySelector(
            '#explore-map .map-view-container',
          ) as HTMLElement | null;
          container?.focus();
        }}
      >
        Skip to map
      </a>

      {/* ── Map ── */}
      {/* S11.4, plan §7: the map precedes the list in Tab order
        (heading, count, map, list) — a keyboard user reaches the map
        without tabbing through the whole list first. The sidebar
        keeps its place on the left by flex `order` (Explore.css), and
        on a narrow screen the map keeps its place on top; only the
        DOM order changed, not the visual layout. The heading and the
        count live in the sidebar header, so they still follow the map
        in Tab order — that much of the plan's order is not met on this
        page, and the backlog says so. */}
      <div className="explore-map" id="explore-map">
        {hook.mapMoved && (
            <button className="search-area-btn btn" onClick={hook.handleSearchArea}>
            Search this area
          </button>
        )}
        <MapView
          locations={hook.filteredLocations.map((loc) => ({
            id: loc.id,
            lat: loc.lat,
            lng: loc.lng,
            type: loc.type,
            name: loc.name,
            service: serviceText(loc.activities, loc.type),
            address: loc.address,
          }))}
          onMarkerClick={hook.handleMarkerClick}
          onClusterFocusFirst={handleClusterFocusFirst}
          onMapMove={hook.handleMapMove}
          selectedLocationId={hook.selectedId}
          hoveredLocationId={hook.hoveredId}
          className="explore-map-container"
          mapLabel="Map of providers. The list beside the map has the same providers in text."
          // Provider-fetch failure (S4.8): the map area says so in
          // words instead of showing an empty map with no markers.
          providersError={hook.error}
          providersRequestId={hook.errorRequestId}
          onRetryProviders={hook.retry}
          // Zero results (S11.3): a valid query that matched nothing
          // — the map area states it in text instead of showing an
          // empty map, or a default-city map as if it were results.
          // Only once the fetch has finished: while loading, the map
          // shows its loading state, not this.
          noResults={!hook.loading && !hook.error && hook.filteredLocations.length === 0}
        />

        {/* Legend (S4.7): a real filter, not a label. The entries are
          the marker colours in the current set, in a fixed order, with
          their counts — clicking one filters the map and the list to
          that colour. Categories with no providers here never appear. */}
        <MapLegend
          categories={['community', 'professional', 'mixed', 'unknown', 'bcyf']
            .map((key) => {
              const found = hook.costKindCounts.find((entry) => entry.key === key);
              if (!found) return null;
              return {
                key,
                color: MARKER_COLORS[key] ?? MARKER_COLORS.default,
                label: MARKER_LABELS[key] ?? key,
                count: found.count,
              };
            })
            .filter((entry): entry is NonNullable<typeof entry> => entry !== null)}
          activeKey={hook.activeCostKind}
          onSelect={hook.setActiveCostKind}
        />

        {/* Detail Panel */}
        {hook.selectedLocation && (
          <div className={`explore-detail-overlay ${hook.selectedLocation ? 'open' : ''}`}>
            <LocationDetail
              location={hook.selectedLocation}
              onClose={hook.handleCloseDetail}
              onLogActivity={() => hook.setShowActivityForm(true)}
            />
          </div>
        )}
      </div>

      <ExploreSidebar
        navigate={navigate}
        locationsLength={hook.locations.length}
        filteredLocations={hook.filteredLocations}
        searchQuery={hook.searchQuery}
        setSearchQuery={hook.setSearchQuery}
        activeActivity={hook.activeActivity}
        setActiveActivity={hook.setActiveActivity}
        activeMBTA={hook.activeMBTA}
        setActiveMBTA={hook.setActiveMBTA}
        activityFilters={hook.activityFilters}
        loading={hook.loading}
        error={hook.error}
        errorRequestId={hook.errorRequestId}
        onRetry={hook.retry}
        hoveredId={hook.hoveredId}
        setHoveredId={hook.setHoveredId}
        selectedId={hook.selectedId}
        handleCardClick={hook.handleCardClick}
      />

      {/* Activity Log Form Modal — outside map stacking context */}
      {hook.showActivityForm && (
        <ActivityLogForm
          location={hook.selectedLocation}
          onClose={() => hook.setShowActivityForm(false)}
          onSuccess={() => {
            hook.setShowActivityForm(false);
            hook.handleCloseDetail();
          }}
        />
      )}
    </div>
  );
}
