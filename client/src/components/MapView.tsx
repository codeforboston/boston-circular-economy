import { useEffect, useRef, useState } from 'react';
import { MapFacade } from '../lib/map/MapFacade';
import { mapAriaLabel } from '../lib/map/mapAriaLabel';
import { isWebGLFailure } from '../lib/map/webglSupport';
import { MARKER_COLORS } from '../lib/types';
import './MapView.css';

interface LocationData {
  id: number;
  lat: number;
  lng: number;
  type: string;
  name: string;
  /** Plain-words service text for the marker announcement (S4.6). */
  service?: string;
}

interface MapViewProps {
  locations: LocationData[];
  onMarkerClick?: (locationId: number) => void;
  /** Cluster activation at the maximum zoom (plan §3.2, S11.2): the
   * cluster cannot expand further, so the provider reports its
   * member ids in list order and the page focuses the first list
   * entry. */
  onClusterFocusFirst?: (locationIds: number[]) => void;
  onMapMove?: (bounds: { north: number; south: number; east: number; west: number }) => void;
  selectedLocationId?: number | null;
  hoveredLocationId?: number | null;
  className?: string;
  /** Accessible name for the map region, announced once (S4.6). */
  mapLabel?: string;
  /** Plain-words provider-fetch failure from the page (S4.8). When
   * set, the map is not started at all — there is nothing to show —
   * and this text stands in the map area instead of an empty map. */
  providersError?: string | null;
  /** Request id of the failed load (S8.3), if the server gave one —
   * shown under the error so the user can quote it in feedback. */
  providersRequestId?: string | null;
  /** Retry the provider fetch (S4.8). The page owns the fetch, so it
   * owns the retry; the map only offers the button. */
  onRetryProviders?: () => void;
  /** Zero results (S11.3, plan §7): a valid-but-unmatched query —
   * the page knows the fetch finished with nothing, so the map is
   * not started at all and this text stands in the map area instead
   * of an empty map, or a default-city map shown as if it were
   * results. The list shows its own empty state beside it. */
  noResults?: boolean;
}

/** What the map area is doing (S4.8, S11.3, Issue #74). `loading`
 * keeps the shimmer and its words until the tiles report;
 * `tile-failed` means the tiles in view all errored, and the markers
 * underneath still work; `failed` means the map itself did not start,
 * or a map call failed after it started; `webgl-failed` means the
 * browser has no WebGL at all, so the engine was never loaded;
 * `empty` means a valid query matched nothing, so no map was
 * started. */
type MapStatus = 'loading' | 'ready' | 'tile-failed' | 'failed' | 'webgl-failed' | 'empty';

// The exact words of each state (S4.8, S11.3). Plain words, and each
// failure says what still works — the list — and what to try next.
const TILE_FAILURE_TITLE = 'The map background did not load';
const TILE_FAILURE_BODY =
  'The list still shows all the providers — use the list to find one. Check your connection, then try the map again.';
const MAP_FAILURE_TITLE = 'The map did not load';
const MAP_FAILURE_BODY =
  'The list still shows all the providers — use the list to find one. Try the map again.';
const WEBGL_FAILURE_TITLE =
  'Your browser cannot show the map. The list below still shows all providers.';
const WEBGL_FAILURE_BODY =
  'The list still shows all the providers — use the list to find one.';
const EMPTY_TITLE = 'No providers match this search';
const EMPTY_BODY = 'Try a different search or clear a filter — the map shows only providers that match.';
const PROVIDERS_FAILURE_TITLE = 'The providers did not load';
const PROVIDERS_FAILURE_BODY = 'The map has nothing to show. Try loading the providers again.';

export default function MapView({
  locations,
  onMarkerClick,
  onClusterFocusFirst,
  onMapMove,
  selectedLocationId,
  hoveredLocationId,
  className = '',
  mapLabel,
  providersError,
  providersRequestId,
  onRetryProviders,
  noResults,
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<MapStatus>('loading');
  // Every retry re-runs the mount effect, which starts the map again
  // from scratch — a retry is a fresh attempt, not a second layer.
  const [attempt, setAttempt] = useState(0);
  // The provider starts at zoom 13 (its default); every move after that
  // reports the zoom, so this stays true. The wrapper carries it as
  // data-map-zoom so the current zoom is checkable — cluster behaviour
  // is per zoom (S4.5).
  const [zoom, setZoom] = useState<number>(13);
  // Bounds fit once, on load (plan §3.3): the first non-empty set of
  // locations fits the view, capped at the maximum zoom. Later
  // changes (a filter, SHOW MORE) never re-fit — the visitor owns the
  // view after load, and a re-fit would yank it back.
  const fittedRef = useRef(false);

  useEffect(() => {
    if (providersError) return;
    // Zero results (S11.3): the fetch finished with nothing, so no
    // map is started — no default-city map, no empty map. When a
    // later query matches again this effect re-runs and starts it.
    if (noResults) {
      setStatus('empty');
      return;
    }
    if (!mapContainerRef.current) return;

    setStatus('loading');
    fittedRef.current = false;
    const containerId = 'map-container-' + Math.random().toString(36).substring(2, 9);
    mapContainerRef.current.id = containerId;

    // A failed map call reports here as well as to the console, so it
    // shows in text instead of leaving a map that quietly does nothing.
    MapFacade.onError(() => {
      setStatus('failed');
    });
    // Registered before init so no tile report is missed: init returns
    // before the tiles arrive, and the status stays `loading` until
    // this reports ready or failed.
    MapFacade.onTileStatus((tileStatus) => {
      if (tileStatus === 'ready') setStatus('ready');
      else if (tileStatus === 'failed') setStatus('tile-failed');
    });

    try {
      MapFacade.init(containerId, mapLabel ? { ariaLabel: mapLabel } : undefined);
    } catch (err) {
      console.error('Failed to initialize map', err);
      // A browser with no WebGL at all gets its own words (plan §7),
      // not the generic map failure: retrying cannot fix a missing
      // capability, so the WebGL state offers no retry button.
      setStatus(isWebGLFailure(err) ? 'webgl-failed' : 'failed');
    }

    return () => {
      MapFacade.destroy();
      MapFacade.onError(undefined);
    };
    // Mount-only per attempt: the map is created once, and the label
    // is fixed for the page that mounts it. A retry bumps `attempt`
    // and starts it again; a zero-results flip starts or stops it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, providersError, noResults]);

  // The map is live once it started, even when the tiles failed — the
  // markers are DOM, not tiles, and still work under the notice.
  const mapLive = status === 'ready' || status === 'tile-failed';

  // The region announcement (plan §7, S11.4): the provider sets the
  // static per-page label at init, before the providers arrive. Once
  // they are here, the announcement carries the live count — "Map view
  // of N providers. Use the list for full details and contact
  // information." — so a screen reader hears the same supplementary
  // view the sighted user sees, with the count the page itself states.
  // The count only (not the array) is the dependency: the pages build
  // a new array on every render, and re-setting an unchanged label on
  // every render is churn for nothing.
  useEffect(() => {
    if (!mapLive || locations.length === 0 || !mapContainerRef.current) return;
    mapContainerRef.current.setAttribute('aria-label', mapAriaLabel(locations.length));
  }, [mapLive, locations.length]);

  useEffect(() => {
    if (!mapLive) return;

    MapFacade.addMarkers(locations, MARKER_COLORS);

    if (onMarkerClick) {
      MapFacade.onMarkerClick(onMarkerClick);
    }

    if (onClusterFocusFirst) {
      MapFacade.onClusterFocusFirst(onClusterFocusFirst);
    }

    // Always registered, not only when the parent wants moves: the zoom
    // it reports keeps data-map-zoom true, and the move is passed on to
    // the parent when it asked for moves.
    MapFacade.onMapMove((bounds) => {
      setZoom(bounds.zoom);
      onMapMove?.(bounds);
    });
  }, [locations, mapLive, onMarkerClick, onClusterFocusFirst, onMapMove]);

  // Bounds fit once, on load (plan §3.3): the first non-empty set of
  // locations fits the view, capped at the maximum zoom by the
  // provider. The locations arrive after the map mounts (the fetch),
  // so this waits for the first non-empty set rather than fitting an
  // empty map.
  useEffect(() => {
    if (!mapLive || locations.length === 0 || fittedRef.current) return;
    fittedRef.current = true;
    MapFacade.fitBounds(locations);
  }, [locations, mapLive]);

  // One highlight, shared by Explore and results: the hovered marker wins
  // when there is one, else the selected marker stays highlighted. This is
  // the list-to-map half of the sync — a picked card highlights its marker
  // without a second mechanism. (S4.4 extends this to results.)
  const highlightedId = hoveredLocationId ?? selectedLocationId ?? null;
  useEffect(() => {
    if (!mapLive) return;

    if (highlightedId) {
      MapFacade.highlightMarker(highlightedId);
    } else {
      MapFacade.clearHighlight();
    }
  }, [highlightedId, mapLive]);

  // The locations array is rebuilt on every render (the pages build
  // a new array each time), so it must never be a dependency of a
  // camera effect: the effect would re-run on every render and
  // restart the fly on every frame, so the ease never lands — the
  // map stalls part-way to the pick (seen at zoom 14.8 of 16). The
  // latest locations live in a ref, synced before the fly effect
  // runs; the fly runs only when the pick itself changes, or when
  // the map becomes live with a pick already set.
  const locationsRef = useRef(locations);
  useEffect(() => {
    locationsRef.current = locations;
  });

  useEffect(() => {
    if (!mapLive || !selectedLocationId) return;

    const selectedLoc = locationsRef.current.find((l) => l.id === selectedLocationId);
    if (selectedLoc) {
      MapFacade.flyTo(selectedLoc.lat, selectedLoc.lng, 16);
    }
  }, [selectedLocationId, mapLive]);

  return (
    <div
      className={`map-view-wrapper ${className}`}
      data-highlighted-location-id={highlightedId ?? undefined}
      data-map-zoom={zoom}
      data-map-status={status}
    >
      {status === 'loading' && !providersError && (
        // The shimmer stays as the loading look — but the words are the
        // state, not the shimmer alone: role="status" announces them.
        <div className="map-view-shimmer" role="status">
          Loading map...
        </div>
      )}
      {status === 'tile-failed' && !providersError && (
        // A strip across the top of the map, not a full cover: the
        // markers underneath still work, and the list beside the map
        // still holds every provider.
        <div className="map-view-notice" role="alert">
          <p className="map-view-notice-title">{TILE_FAILURE_TITLE}</p>
          <p>{TILE_FAILURE_BODY}</p>
          <button type="button" className="map-view-retry" onClick={() => setAttempt((n) => n + 1)}>
            Try the map again
          </button>
        </div>
      )}
      {status === 'failed' && !providersError && (
        <div className="map-view-error" role="alert">
          <p className="map-view-error-title">{MAP_FAILURE_TITLE}</p>
          <p>{MAP_FAILURE_BODY}</p>
          <button type="button" className="map-view-retry" onClick={() => setAttempt((n) => n + 1)}>
            Try the map again
          </button>
        </div>
      )}
      {status === 'webgl-failed' && !providersError && (
        // No retry button: a missing capability cannot be fixed by
        // trying again — the list beside the map is the way forward.
        <div className="map-view-error" role="alert">
          <p className="map-view-error-title">{WEBGL_FAILURE_TITLE}</p>
          <p>{WEBGL_FAILURE_BODY}</p>
        </div>
      )}
      {status === 'empty' && !providersError && (
        // Not an error, so not the red error style: a plain statement
        // in body text, in the map area, where the map would have been.
        <div className="map-view-empty" role="status">
          <p className="map-view-empty-title">{EMPTY_TITLE}</p>
          <p>{EMPTY_BODY}</p>
        </div>
      )}
      {providersError ? (
        <div className="map-view-error" role="alert">
          <p className="map-view-error-title">{PROVIDERS_FAILURE_TITLE}</p>
          <p>{PROVIDERS_FAILURE_BODY}</p>
          {providersRequestId && <p>Reference: {providersRequestId}</p>}
          {onRetryProviders && (
            <button type="button" className="map-view-retry" onClick={onRetryProviders}>
              Try again
            </button>
          )}
        </div>
      ) : (
        // tabIndex -1 (S11.4): the container takes script focus without
        // joining the Tab order — the skip link lands focus here, and a
        // plain div without it swallows the focus() call, so the link
        // did nothing. The map's own tabbable stops (canvas, controls,
        // markers) follow after it.
        <div
          ref={mapContainerRef}
          className="map-view-container"
          tabIndex={-1}
          style={{ visibility: mapLive ? 'visible' : 'hidden' }}
        />
      )}
    </div>
  );
}
