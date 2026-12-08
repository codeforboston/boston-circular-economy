import 'maplibre-gl/dist/maplibre-gl.css';
import * as maplibregl from 'maplibre-gl';
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

// MapLibre v6 is ESM-only and has no default export, so the provider
// uses a namespace import (S11.6). The worker is a real module file
// in v6, not an inlined blob: under Vite it must go through the
// worker pipeline (`?worker&url`, not plain `?url` — plain `?url`
// emits the worker shim verbatim without its sibling
// `maplibre-gl-shared.mjs`, and the worker then dies on its first
// import with no vector tiles loading). This runs once at module
// load, before any Map is constructed.
setWorkerUrl(workerUrl);
import type { MapProvider, MapOptions, MarkerLocation } from './MapProviderInterface';
import { MAP_STYLE_URL, MAP_MAX_ZOOM, correctMapAttribution } from './mapStyle';
import { decideTileStatus, type TileStatus } from './tileStatus';
import {
  hasUsableCoordinates,
  locationsToFeatureCollection,
  toLngLat,
} from './mapGeojson';
import {
  clusterAriaLabel,
  clusterCountText,
  firstMemberInListOrder,
  resolveClusterActivation,
} from './clusterActivation';
import { cameraDurationMs } from './cameraMotion';
import { isWebGLAvailable, WEBGL_UNAVAILABLE_MESSAGE } from './webglSupport';

// MapLibre provider (S11.1, Epic E11), behind the same
// MapProviderInterface the previous provider used — no page-code rewrite: MapView
// and the pages keep working through MapFacade.
//
// The provider uses maplibre-gl directly, not react-map-gl: the
// interface is imperative (init / destroy / addMarkers / flyTo), and
// react-map-gl is a React-component API that cannot implement it
// without a wrapper component. react-map-gl was removed from the
// dependencies in S11.2: clustering and button markers are built on
// the imperative provider (a GeoJSON source with native clustering
// plus maplibre-gl Marker buttons), so the wrapper would be an
// unused dependency.
//
// Markers are HTML <button> elements (plan §3.1): a button takes
// keyboard focus, activates with Enter/Space natively, and carries an
// aria-label a screen reader reads. A canvas symbol layer can do none
// of those. Native clustering is S11.2: the providers live in one
// GeoJSON source with `cluster: true`, and the buttons on the map are
// rendered from the source's clustered features at the current zoom —
// one button per provider at street zoom, one button per cluster
// (with the count as text) at city zoom.
//
// Tile stall line (S4.8): how long the map may produce no tile at
// all — loaded or errored — before the map says it failed. Thirty
// seconds, as the previous provider had: long enough for a slow
// produce a tile, short enough that a hung map does not spin without
// words. Provisional (S4.8).
const TILE_STALL_MS = 30000;

// Grace after the first error before the style loads (S4.8): when the
// style document itself cannot be fetched, no tile can ever arrive —
// the sources live in the style — so a style that is still unloaded
// five seconds after its first error is a failed background, not a
// slow one. The timer is cleared if the style does load, so a slow
// style that recovers never reports failed. Provisional (S4.8).
const STYLE_ERROR_GRACE_MS = 5000;

// Boston centre, [lat, lng] order — the interface takes [lat, lng]
// so init converts to MapLibre's [lng, lat].
const DEFAULT_CENTER: [number, number] = [42.3601, -71.0589];

// The one GeoJSON source for providers (plan §3.2): native
// clustering, `clusterRadius: 50` (MapLibre's default — providers a
// street apart collapse into one readable count at city zoom) and
// `clusterMaxZoom: 14` (at street zoom, 15 and above, clustering
// stops and every provider is its own button).
const PROVIDER_SOURCE_ID = 'providers';
const PROVIDER_CLUSTERS_LAYER_ID = 'providers-clusters';
const PROVIDER_SINGLES_LAYER_ID = 'providers-singles';
const CLUSTER_RADIUS = 50;
const CLUSTER_MAX_ZOOM = 14;

type RenderItem =
  | { kind: 'single'; location: MarkerLocation; sortKey: number }
  | {
      kind: 'cluster';
      clusterId: number;
      count: number;
      lngLat: [number, number];
      sortKey: number;
    };

export class MapLibreProvider implements MapProvider {
  private map: maplibregl.Map | null = null;
  private markers: Map<number, maplibregl.Marker> = new Map();
  // The cluster buttons on screen. A Set, not a map keyed by
  // cluster id: a cluster id is only unique inside one tile level
  // (a z8 cluster and a z9 cluster can share an id), and during a
  // zoom both levels are rendered at once — keying by id let the
  // second button overwrite the first in the map, orphaning its
  // element in the DOM where no later rebuild could remove it
  // (one stale "2 providers" button survived every rebuild). The
  // set holds every button on screen, so a rebuild removes all of
  // them.
  private clusterMarkers: Set<maplibregl.Marker> = new Set();
  private routeSourceId = 'route';
  private routeLayerId = 'route-line';
  private pendingRoute: Array<[number, number]> | null = null;
  // Tile-load state (S4.8, Issue #74). The counts decide ready vs
  // failed (see tileStatus.ts). A tile that arrives after a failure
  // clears it — a pan onto working tiles is a working map, not a
  // failed one.
  private tileLoaded = 0;
  private tileErrored = 0;
  private tileStatus: TileStatus = 'pending';
  private tileStatusHandler?: (status: TileStatus) => void;
  private tileStallTimer: ReturnType<typeof setTimeout> | null = null;
  private styleErrorTimer: ReturnType<typeof setTimeout> | null = null;
  private styleLoaded = false;
  private styleFailed = false;
  private idleSettled = false;
  private markerClickHandler?: (id: number) => void;
  private clusterFocusHandler?: (locationIds: number[]) => void;
  private mapMoveHandler?: (bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
    zoom: number;
  }) => void;
  private highlightedMarkerId: number | null = null;
  // The providers the map shows, in list order, and the colours for
  // them (S11.2). The source data and the buttons are both built from
  // this one array, so the map cannot disagree with the list about
  // the set or the order.
  private locations: MarkerLocation[] = [];
  private locationsById: Map<number, MarkerLocation> = new Map();
  private colorMap: Record<string, string> = {};
  // The last set handed to addMarkers, as text: the pages rebuild
  // their locations array on every render, so a call with the same
  // providers in the same order is a no-op, not a source re-set —
  // re-setting the source on every render would re-tile the worker
  // for nothing.
  private locationsSignature = '';
  // Marker renders are guarded by a signature of what is on the map:
  // a move that changes nothing visible rebuilds nothing, so a
  // keyboard user tabbing through markers never loses focus to a
  // rebuild. A sequence number invalidates a render that is still
  // awaiting cluster leaves when the data or the view changes.
  private lastRenderSignature = '';
  private refreshSeq = 0;

  init(containerId: string, options?: MapOptions): void {
    if (this.map) return;

    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Map container '${containerId}' not found.`);
    }

    const center = options?.center || DEFAULT_CENTER;
    const zoom = options?.zoom || 13;

    // WebGL availability (S11.3, plan §7): the probe runs before
    // the engine is loaded, so a browser with no WebGL at all never
    // loads it. MapView catches the throw and shows the WebGL words
    // with the list intact (plan §7) — a failed map never takes the
    // list down. The Map constructor itself also throws without
    // WebGL; MapView classifies that throw the same way.
    if (!isWebGLAvailable()) {
      throw new Error(WEBGL_UNAVAILABLE_MESSAGE);
    }
    this.map = new maplibregl.Map({
      container,
      style: MAP_STYLE_URL,
      // The TileJSON's attribution omits the em dash (S12.2), so the
      // style is corrected before it commits — the rendered
      // attribution reads "OpenFreeMap © OpenMapTiles — Data from
      // OpenStreetMap" with the TileJSON's links kept.
      transformStyle: correctMapAttribution,
      center: [center[1], center[0]],
      zoom,
      minZoom: options?.minZoom,
      maxZoom: options?.maxZoom ?? MAP_MAX_ZOOM,
      // No attributionControl option: the default is on, and it must
      // stay on — attribution from the style TileJSON is rendered
      // automatically and the gates check it is present.
    });

    // The map region announces its purpose once (S4.6, Issue #74):
    // one accessible name on the container, the element Tab reaches.
    // The list beside the map holds the same providers in text.
    container.setAttribute('role', 'region');
    container.setAttribute(
      'aria-label',
      options?.ariaLabel ?? 'Map of providers. The list has the same providers in text.',
    );

    this.map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-left');

    // Tab order (plan §7, S11.4): controls, then markers in list
    // order. MapLibre puts the control container after the canvas
    // container in the DOM, so a keyboard user would meet every
    // marker before the zoom control — move it ahead of the canvas
    // container. The controls are absolutely positioned within the
    // map container, so nothing moves on screen; the map keeps the
    // element references, so adding and removing controls still
    // works. After the move, Tab runs: zoom controls, attribution
    // toggle, canvas (arrow-key pan), then the markers.
    const mapContainer = this.map.getContainer();
    const controlContainer = mapContainer.querySelector('.maplibregl-control-container');
    const canvasContainer = mapContainer.querySelector('.maplibregl-canvas-container');
    if (controlContainer && canvasContainer) {
      mapContainer.insertBefore(controlContainer, canvasContainer);
    }

    // Tile-load outcome (S4.8). `load` is the style ready; `data`
    // with sourceDataType `content` is one vector tile arrived;
    // `error` is one tile (or glyph, or sprite) failed; `idle` is the
    // tiles in view settled. `areTilesLoaded()` is the backstop for
    // the loaded count: if the map says its tiles are loaded, at
    // least one arrived, whatever the event counts saw.
    this.tileLoaded = 0;
    this.tileErrored = 0;
    this.tileStatus = 'pending';
    this.styleLoaded = false;
    this.styleFailed = false;
    this.idleSettled = false;
    this.map.on('load', () => {
      this.styleLoaded = true;
      this.clearStyleErrorTimer();
      this.reportTileStatus();
      // The style is what a source needs: only now can the provider
      // source exist, so only now does the map switch from one
      // button per provider to clustered buttons.
      this.onStyleReady();
    });
    this.map.on('data', (e) => {
      if (e.dataType === 'source' && e.sourceDataType === 'content') {
        this.tileLoaded += 1;
        this.reportTileStatus();
      }
    });
    this.map.on('error', () => {
      this.tileErrored += 1;
      // A style that errors and stays unloaded cannot produce tiles
      // at all — give it the grace period, then call it failed.
      if (!this.styleLoaded && !this.styleErrorTimer) {
        this.styleErrorTimer = setTimeout(() => {
          this.styleErrorTimer = null;
          if (!this.styleLoaded) {
            this.styleFailed = true;
            this.reportTileStatus();
          }
        }, STYLE_ERROR_GRACE_MS);
      }
      this.reportTileStatus();
    });
    this.map.on('idle', () => {
      this.idleSettled = true;
      this.reportTileStatus();
      void this.refreshMarkers();
    });
    // A stalled map — no tile arrives and none errors, so `idle`
    // never fires — must still say so instead of loading forever.
    this.clearTileStallTimer();
    this.tileStallTimer = setTimeout(() => {
      if (this.tileStatus === 'pending') {
        this.tileStatus = 'failed';
        this.tileStatusHandler?.('failed');
      }
    }, TILE_STALL_MS);

    // The clustered features depend on the view: a pan or a zoom
    // changes which clusters exist, so the buttons are re-rendered
    // from the source when the move settles. The signature guard in
    // refreshMarkers keeps a move that changes nothing from
    // rebuilding the buttons.
    this.map.on('moveend', () => {
      void this.refreshMarkers();
      if (this.mapMoveHandler && this.map) {
        const bounds = this.map.getBounds();
        this.mapMoveHandler({
          north: bounds.getNorth(),
          south: bounds.getSouth(),
          east: bounds.getEast(),
          west: bounds.getWest(),
          zoom: this.map.getZoom(),
        });
      }
    });
    this.map.on('sourcedata', (e) => {
      if (e.sourceId === PROVIDER_SOURCE_ID) {
        void this.refreshMarkers();
      }
    });
  }

  // Tile-load outcome (S4.8): the counts at settle time decide, and
  // the wrapper is told. Settled means the style loaded and the map
  // went idle for the tiles in view — or the style failed outright
  // (grace period passed with no style, so no tile can arrive). A
  // later settle that brings a tile clears a failure — a pan onto
  // working tiles is a working map.
  private reportTileStatus(): void {
    if (!this.map) return;
    // `areTilesLoaded()` is only evidence when a style actually
    // loaded and nothing errored: with no style it is vacuously
    // true (there are no tiles to load), and a vacuous true must
    // never report a failed background as ready (S4.8). The `data`
    // content events are the primary loaded count; this is only a
    // backstop for a loaded style whose events were missed.
    const loaded =
      this.tileLoaded +
      (this.styleLoaded && this.tileErrored === 0 && this.map.areTilesLoaded() ? 1 : 0);
    const decided = decideTileStatus({
      loaded,
      errored: this.tileErrored,
      settled: (this.styleLoaded && this.idleSettled) || this.styleFailed,
    });
    if (decided === 'pending') return;
    this.clearTileStallTimer();
    if (decided !== this.tileStatus) {
      this.tileStatus = decided;
      this.tileStatusHandler?.(decided);
    }
  }

  private clearTileStallTimer(): void {
    if (this.tileStallTimer) {
      clearTimeout(this.tileStallTimer);
      this.tileStallTimer = null;
    }
  }

  private clearStyleErrorTimer(): void {
    if (this.styleErrorTimer) {
      clearTimeout(this.styleErrorTimer);
      this.styleErrorTimer = null;
    }
  }

  onTileStatus(callback: (status: TileStatus) => void): void {
    this.tileStatusHandler = callback;
    if (this.tileStatus !== 'pending') {
      callback(this.tileStatus);
    }
  }

  destroy(): void {
    this.clearTileStallTimer();
    this.clearStyleErrorTimer();
    this.tileStatus = 'pending';
    this.pendingRoute = null;
    // A render still awaiting cluster leaves must not apply after
    // the map is gone.
    this.refreshSeq += 1;
    this.lastRenderSignature = '';
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    this.markers.clear();
    this.clusterMarkers.clear();
    this.locations = [];
    this.locationsById.clear();
    this.locationsSignature = '';
    this.styleLoaded = false;
    this.clearHighlight();
  }

  /** The provider source, created once the style exists. A source
   * cannot be added before the style loads — that is why the map
   * shows one button per provider until then (see addMarkers). */
  private getProviderSource(): maplibregl.GeoJSONSource | undefined {
    if (!this.map) return undefined;
    return this.map.getSource(PROVIDER_SOURCE_ID) as
      | maplibregl.GeoJSONSource
      | undefined;
  }

  private ensureProviderSource(): void {
    if (!this.map || !this.styleLoaded) return;
    if (this.getProviderSource()) return;
    this.map.addSource(PROVIDER_SOURCE_ID, {
      type: 'geojson',
      data: locationsToFeatureCollection(this.locations),
      cluster: true,
      clusterRadius: CLUSTER_RADIUS,
      clusterMaxZoom: CLUSTER_MAX_ZOOM,
      // Buffer 0 (MapLibre's default is 128): a tile normally
      // carries a buffer of its neighbours' points, so a provider
      // near a tile edge is clustered in the neighbouring tile too —
      // a lone single in its own tile and a member of a cluster next
      // door — and the two views of it are both rendered. The map
      // buttons must account for every provider exactly once (plan
      // §3.3: same set as the list), so each provider belongs to
      // exactly one tile. The trade: a group straddling a tile edge
      // splits into two smaller clusters instead of one seamless
      // one; both counts stay truthful and the sum stays exact.
      buffer: 0,
    });
    // Two layers reference the source, one for clusters and one for
    // single points — they paint nothing (opacity 0), the HTML
    // buttons are the visible markers. The layers are needed all the
    // same: a source no layer references never generates tiles, and
    // `querySourceFeatures` — which refreshMarkers reads the
    // clusters and singles from — only returns features from tiles
    // that exist. Without them the map shows no buttons at all once
    // the style loads.
    this.map.addLayer({
      id: PROVIDER_CLUSTERS_LAYER_ID,
      type: 'circle',
      source: PROVIDER_SOURCE_ID,
      filter: ['has', 'point_count'],
      paint: { 'circle-opacity': 0, 'circle-radius': 5 },
    });
    this.map.addLayer({
      id: PROVIDER_SINGLES_LAYER_ID,
      type: 'circle',
      source: PROVIDER_SOURCE_ID,
      filter: ['!', ['has', 'point_count']],
      paint: { 'circle-opacity': 0, 'circle-radius': 5 },
    });
  }

  private onStyleReady(): void {
    this.ensureProviderSource();
    const source = this.getProviderSource();
    if (source) {
      source.setData(locationsToFeatureCollection(this.locations));
    }
    void this.refreshMarkers();
  }

  addMarkers(locations: MarkerLocation[], colorMap: Record<string, string>): void {
    if (!this.map) return;

    // Same providers, same order, same colours as last time: the
    // pages rebuild their array on every render, and re-setting the
    // source for an unchanged set would re-tile the worker for
    // nothing. A changed set still flows through below.
    const signature = JSON.stringify(locations);
    if (signature === this.locationsSignature && colorMap === this.colorMap) return;
    this.locationsSignature = signature;

    this.locations = locations;
    this.locationsById = new Map(locations.map((loc) => [loc.id, loc]));
    this.colorMap = colorMap;
    // New data invalidates any render still in flight.
    this.refreshSeq += 1;

    if (this.styleLoaded) {
      this.ensureProviderSource();
      const source = this.getProviderSource();
      if (source) {
        source.setData(locationsToFeatureCollection(locations));
      }
      void this.refreshMarkers();
      return;
    }

    // No style yet — the source cannot exist, so there is no
    // clustering to read. Every mappable provider still gets its own
    // button (the S11.1 interim), so a failed background never takes
    // the markers down with it; the switch to clustered buttons
    // happens on `load` (onStyleReady). Results without usable
    // coordinates are listed, never mapped — they are filtered here,
    // never plotted at (0, 0).
    this.renderFallbackSingles();
  }

  /** One button per mappable provider, in list order — the render
   * used while the style has not loaded (no source, no clustering)
   * and the fallback if the source cannot be read. */
  private renderFallbackSingles(): void {
    if (!this.map) return;
    const mappable = this.locations.filter((loc) =>
      hasUsableCoordinates(loc.lat, loc.lng),
    );
    const signature = `fallback:${mappable.map((loc) => loc.id).join(',')}`;
    if (signature === this.lastRenderSignature) return;
    this.lastRenderSignature = signature;
    this.removeAllButtons();
    mappable.forEach((loc) => {
      if (!this.map) return;
      const marker = new maplibregl.Marker({
        element: this.createSingleButton(loc),
        anchor: 'center',
      })
        .setLngLat(toLngLat(loc.lat, loc.lng))
        .addTo(this.map);
      this.markers.set(loc.id, marker);
    });
  }

  /** Re-render the buttons from the clustered source, in list order.
   * The features come from the source's tiles at the current zoom, so
   * a city zoom yields cluster buttons and a street zoom yields one
   * button per provider in view. A render whose signature matches
   * the last one rebuilds nothing — Tab focus survives pans and
   * idles that change nothing visible. */
  private async refreshMarkers(): Promise<void> {
    if (!this.map) return;
    const seq = this.refreshSeq;

    if (!this.styleLoaded || !this.getProviderSource()) {
      this.renderFallbackSingles();
      return;
    }

    // The buttons come from the features actually rendered at the
    // current zoom in the current viewport — the two invisible
    // layers above. `querySourceFeatures` is not the read: it
    // returns features from every tile the source has loaded,
    // including tiles at other zoom levels still in the cache, so
    // the same provider is counted in several clusters at once
    // (376 counted for 147 providers at city zoom).
    let features: GeoJSON.Feature[] | undefined;
    try {
      features = this.map.queryRenderedFeatures({
        layers: [PROVIDER_CLUSTERS_LAYER_ID, PROVIDER_SINGLES_LAYER_ID],
      }) as GeoJSON.Feature[];
    } catch {
      features = undefined;
    }
    // The read failed (the layers are not there yet): one button
    // per provider rather than an empty map — `sourcedata` or
    // `idle` re-renders the clustered buttons when they arrive.
    if (features === undefined) {
      this.renderFallbackSingles();
      return;
    }

    const items: RenderItem[] = [];
    for (const feature of features) {
      const props = (feature.properties ?? {}) as Record<string, unknown>;
      const geometry = feature.geometry;
      if (!geometry || geometry.type !== 'Point') continue;
      const lngLat = geometry.coordinates as [number, number];
      if (props.cluster === true) {
        const clusterId = props.cluster_id;
        const count = props.point_count;
        if (typeof clusterId !== 'number' || typeof count !== 'number') continue;
        items.push({ kind: 'cluster', clusterId, count, lngLat, sortKey: Number.POSITIVE_INFINITY });
      } else {
        const id = props.id;
        if (typeof id !== 'number') continue;
        const location = this.locationsById.get(id);
        if (!location) continue;
        items.push({
          kind: 'single',
          location,
          sortKey: this.locations.findIndex((loc) => loc.id === id),
        });
      }
    }

    // De-duplicate: rendered features come back once per tile they
    // appear in, and a GeoJSON tile carries a buffer around its edge,
    // so a provider near a tile edge is returned by the neighbouring
    // tile too — MapLibre only collapses duplicates inside one tile.
    // Without this, the same provider is counted in several clusters
    // at once (190 counted for 147 providers at city zoom). A single
    // is the same provider by id; a cluster is the same cluster by
    // its member count and its centre, which are the same in every
    // tile copy (the centre is the average of the same members).
    const deduped: RenderItem[] = [];
    const seenSingles = new Set<number>();
    const seenClusters = new Set<string>();
    for (const item of items) {
      if (item.kind === 'single') {
        if (seenSingles.has(item.location.id)) continue;
        seenSingles.add(item.location.id);
        deduped.push(item);
      } else {
        const key = `${item.count}@${item.lngLat[0]},${item.lngLat[1]}`;
        if (seenClusters.has(key)) continue;
        seenClusters.add(key);
        deduped.push(item);
      }
    }
    items.length = 0;
    items.push(...deduped);

    const signature = `cluster:${items
      .map((item) =>
        item.kind === 'cluster'
          ? `c${item.clusterId}:${item.count}`
          : `s${item.location.id}`,
      )
      .join(',')}`;
    if (signature === this.lastRenderSignature) return;

    // A cluster's place in Tab order is its first member's place in
    // the list (plan §7: focus order is list order, not map-paint
    // order), so the leaves are read for the clusters on screen.
    // The read is async — if the data or the view changed while it
    // ran, this render is stale and is dropped.
    const source = this.getProviderSource();
    if (source) {
      await Promise.all(
        items
          .filter(
            (item): item is Extract<RenderItem, { kind: 'cluster' }> =>
              item.kind === 'cluster',
          )
          .map(async (item) => {
            try {
              const leaves = await source.getClusterLeaves(item.clusterId, item.count, 0);
              const memberIds = leaves
                .map((leaf) => (leaf.properties as Record<string, unknown> | null)?.id)
                .filter((id): id is number => typeof id === 'number');
              const orderedIds = this.locations.map((loc) => loc.id);
              const first = firstMemberInListOrder(memberIds, orderedIds);
              item.sortKey = first === null ? Number.POSITIVE_INFINITY : orderedIds.indexOf(first);
            } catch {
              item.sortKey = Number.POSITIVE_INFINITY;
            }
          }),
      );
    }
    if (!this.map || seq !== this.refreshSeq) return;

    items.sort((a, b) => a.sortKey - b.sortKey);
    this.lastRenderSignature = signature;

    // Focus must survive the rebuild: if the user was tabbing
    // through markers, the new button with the same key takes focus
    // back, so the walk continues where it was.
    const active = document.activeElement as HTMLElement | null;
    const focusedKey =
      active && active.dataset && active.dataset.markerKey
        ? active.dataset.markerKey
        : null;

    this.removeAllButtons();
    items.forEach((item) => {
      if (!this.map) return;
      if (item.kind === 'single') {
        const marker = new maplibregl.Marker({
          element: this.createSingleButton(item.location),
          anchor: 'center',
        })
          .setLngLat(toLngLat(item.location.lat, item.location.lng))
          .addTo(this.map);
        this.markers.set(item.location.id, marker);
      } else {
        const marker = new maplibregl.Marker({
          element: this.createClusterButton(item.clusterId, item.count, item.lngLat),
          anchor: 'center',
        })
          .setLngLat(item.lngLat)
          .addTo(this.map);
        this.clusterMarkers.add(marker);
      }
    });

    if (focusedKey) {
      const replacement = document.querySelector<HTMLElement>(
        `[data-marker-key="${focusedKey}"]`,
      );
      replacement?.focus({ preventScroll: true });
    }
  }

  private removeAllButtons(): void {
    this.markers.forEach((marker) => marker.remove());
    this.markers.clear();
    this.clusterMarkers.forEach((marker) => marker.remove());
    this.clusterMarkers.clear();
  }

  /** The marker announcement (plan §3.1): name, service in plain
   * words, address — the same plain-language labels the list uses,
   * never a raw enum. A picked marker adds ", selected". */
  private markerAriaLabel(loc: MarkerLocation, selected: boolean): string {
    const parts = [loc.name];
    if (loc.service) parts.push(loc.service);
    if (loc.address) parts.push(loc.address);
    let label = parts.join(', ');
    if (selected) label += ', selected';
    return label;
  }

  /** One button per provider (plan §3.1). The visible label is short
   * (the name); the full details live in the aria-label. The dot
   * keeps the provider's colour, but colour is never the only carrier
   * — the name is text, and the picked marker adds a border and a
   * "Selected" tag, not a colour change alone. */
  private createSingleButton(loc: MarkerLocation): HTMLButtonElement {
    const color = this.colorMap[loc.type] || this.colorMap.default || '#64748B';
    const selected = this.highlightedMarkerId === loc.id;

    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'maplibre-marker';
    el.dataset.markerKey = `single:${loc.id}`;
    el.dataset.locationId = String(loc.id);
    el.setAttribute('aria-label', this.markerAriaLabel(loc, selected));
    const dot = document.createElement('span');
    dot.className = 'marker-dot';
    dot.setAttribute('aria-hidden', 'true');
    // `background`, not `background-color`: the 'mixed' colour is a
    // split gradient (S4.7), and a solid colour renders the same
    // through `background`.
    dot.style.background = color;
    const name = document.createElement('span');
    name.className = 'marker-name';
    name.textContent = loc.name;
    const tag = document.createElement('span');
    tag.className = 'marker-selected-tag';
    tag.textContent = 'Selected';
    el.append(dot, name, tag);
    if (selected) {
      el.classList.add('marker-highlighted');
    }

    el.addEventListener('click', () => {
      if (this.markerClickHandler) {
        this.markerClickHandler(loc.id);
      }
    });
    return el;
  }

  /** One button per cluster (plan §3.2): a shape that differs from a
   * single-provider marker, showing the count as text — "12
   * providers", never a bare dot. The count is text, not colour
   * alone. */
  private createClusterButton(
    clusterId: number,
    count: number,
    lngLat: [number, number],
  ): HTMLButtonElement {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'maplibre-marker maplibre-cluster';
    el.dataset.markerKey = `cluster:${clusterId}`;
    el.dataset.clusterId = String(clusterId);
    el.dataset.pointCount = String(count);
    el.setAttribute('aria-label', clusterAriaLabel(count));
    const label = document.createElement('span');
    label.className = 'marker-cluster-count';
    label.textContent = clusterCountText(count);
    el.appendChild(label);

    el.addEventListener('click', () => {
      void this.activateCluster(clusterId, lngLat, count);
    });
    return el;
  }

  /** Camera animation length (S11.2, S11.3): see cameraMotion.ts —
   * reduced motion jumps, and so does a move while the style has not
   * loaded (an animated move would never arrive there). */
  private cameraDuration(ms: number): number {
    return cameraDurationMs(ms, { styleLoaded: this.styleLoaded });
  }

  /** Cluster activation, mouse and keyboard identically (plan §3.2):
   * zoom to the cluster's expansion zoom, centred on the cluster. If
   * the cluster cannot expand further, activation moves focus to the
   * first list entry in that cluster instead of doing nothing.
   * Reduced motion disables the zoom animation. */
  private async activateCluster(
    clusterId: number,
    lngLat: [number, number],
    count: number,
  ): Promise<void> {
    if (!this.map) return;
    const source = this.getProviderSource();
    if (!source) return;
    let expansionZoom: number;
    try {
      expansionZoom = await source.getClusterExpansionZoom(clusterId);
    } catch {
      // The expansion zoom is unknown — treat the cluster as unable
      // to expand, so activation still does something useful.
      expansionZoom = Number.POSITIVE_INFINITY;
    }
    if (!this.map) return;
    const decision = resolveClusterActivation({
      currentZoom: this.map.getZoom(),
      expansionZoom,
      maxZoom: MAP_MAX_ZOOM,
    });
    if (decision.action === 'focus-first') {
      await this.focusFirstClusterMember(clusterId, count);
      return;
    }
    this.map.easeTo({
      center: lngLat,
      zoom: decision.zoom,
      duration: this.cameraDuration(500),
    });
  }

  private async focusFirstClusterMember(clusterId: number, count: number): Promise<void> {
    const source = this.getProviderSource();
    if (!source) return;
    let memberIds: number[] = [];
    try {
      const leaves = await source.getClusterLeaves(clusterId, count, 0);
      memberIds = leaves
        .map((leaf) => (leaf.properties as Record<string, unknown> | null)?.id)
        .filter((id): id is number => typeof id === 'number');
    } catch {
      memberIds = [];
    }
    // In list order, so the first entry is the one the list shows
    // first — the page then focuses that entry.
    const ordered = this.locations
      .map((loc) => loc.id)
      .filter((id) => memberIds.includes(id));
    if (ordered.length > 0) {
      this.clusterFocusHandler?.(ordered);
    }
  }

  clearMarkers(): void {
    this.removeAllButtons();
    const source = this.getProviderSource();
    if (source) {
      source.setData(locationsToFeatureCollection([]));
    }
    this.locations = [];
    this.locationsById.clear();
    this.locationsSignature = '';
    this.refreshSeq += 1;
    this.lastRenderSignature = '';
    this.clearHighlight();
  }

  flyTo(lat: number, lng: number, zoom = 15): void {
    if (!this.map) return;
    // Duration 0 jumps when the style has not loaded or the user
    // prefers reduced motion (see cameraDuration) — an animated fly
    // would never arrive in the first case.
    this.map.flyTo({
      center: [lng, lat],
      zoom,
      duration: this.cameraDuration(1500),
    });
  }

  fitBounds(locations: Array<{ lat: number; lng: number }>, padding = 50): void {
    if (!this.map || locations.length === 0) return;

    // Capped at the maximum zoom (plan §3.3): a single provider must
    // not fill the screen at street level. Duration 0 jumps when the
    // style has not loaded or the user prefers reduced motion (see
    // cameraDuration) — an animated fit would never arrive in the
    // first case.
    const lngs = locations.map((loc) => loc.lng);
    const lats = locations.map((loc) => loc.lat);
    this.map.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding, maxZoom: MAP_MAX_ZOOM, duration: this.cameraDuration(500) },
    );
  }

  async showRoute(fromLat: number, fromLng: number, toLat: number, toLng: number): Promise<void> {
    if (!this.map) return;

    this.clearRoute();

    try {
      // OSRM expects coordinates in lng,lat format
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/walking/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`,
      );
      if (!response.ok) throw new Error('Route calculation failed');

      const data = await response.json();
      if (data.routes && data.routes.length > 0) {
        const coordinates = data.routes[0].geometry.coordinates as Array<[number, number]>;
        // A source cannot be added before the style loads — hold the
        // route and apply it on `load` instead of throwing.
        if (!this.map.isStyleLoaded()) {
          this.pendingRoute = coordinates;
          this.map.once('load', () => {
            if (this.pendingRoute) {
              const pending = this.pendingRoute;
              this.pendingRoute = null;
              this.drawRoute(pending);
            }
          });
          return;
        }
        this.drawRoute(coordinates);
      }
    } catch (err) {
      console.error('Error fetching route:', err);
    }
  }

  private drawRoute(coordinates: Array<[number, number]>): void {
    if (!this.map) return;
    this.map.addSource(this.routeSourceId, {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates },
      },
    });
    this.map.addLayer({
      id: this.routeLayerId,
      type: 'line',
      source: this.routeSourceId,
      paint: {
        'line-color': '#3B82F6',
        'line-width': 4,
        'line-opacity': 0.7,
        'line-dasharray': [10, 10],
      },
    });
    const source = this.map.getSource(this.routeSourceId);
    if (source && source.type === 'geojson') {
      // Fit the view to the route, as the old provider did.
      const lngs = coordinates.map((c) => c[0]);
      const lats = coordinates.map((c) => c[1]);
      this.map.fitBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: 50 },
      );
    }
  }

  clearRoute(): void {
    if (!this.map) return;
    this.pendingRoute = null;
    if (this.map.getLayer(this.routeLayerId)) {
      this.map.removeLayer(this.routeLayerId);
    }
    if (this.map.getSource(this.routeSourceId)) {
      this.map.removeSource(this.routeSourceId);
    }
  }

  highlightMarker(locationId: number): void {
    // The highlight is stored even when the marker is not on the map
    // right now — the provider may be inside a cluster, or outside
    // the current bounds. The button takes the class when it renders
    // (see createSingleButton), so a pick that lands while the map
    // is still zooming to it is never lost.
    if (this.highlightedMarkerId === locationId) return;
    this.clearHighlight();
    this.highlightedMarkerId = locationId;

    const marker = this.markers.get(locationId);
    if (marker) {
      const el = marker.getElement();
      el.classList.add('marker-highlighted');
      el.style.zIndex = '1000';
      const loc = this.locationsById.get(locationId);
      if (loc) {
        el.setAttribute('aria-label', this.markerAriaLabel(loc, true));
      }
    }
  }

  clearHighlight(): void {
    if (this.highlightedMarkerId !== null) {
      const marker = this.markers.get(this.highlightedMarkerId);
      if (marker) {
        const el = marker.getElement();
        el.classList.remove('marker-highlighted');
        el.style.zIndex = '';
        const loc = this.locationsById.get(this.highlightedMarkerId);
        if (loc) {
          el.setAttribute('aria-label', this.markerAriaLabel(loc, false));
        }
      }
    }
    this.highlightedMarkerId = null;
  }

  onMarkerClick(callback: (locationId: number) => void): void {
    this.markerClickHandler = callback;
  }

  onClusterFocusFirst(callback: (locationIds: number[]) => void): void {
    this.clusterFocusHandler = callback;
  }

  onMapMove(
    callback: (bounds: { north: number; south: number; east: number; west: number; zoom: number }) => void,
  ): void {
    this.mapMoveHandler = callback;
  }

  getProviderName(): string {
    return 'maplibre';
  }
}
