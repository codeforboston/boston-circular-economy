/** One provider on the map. `service` is plain-words text for the
 * marker announcement (S4.6, Issue #74) — the callers build it from
 * the data they hold, so the provider only has to say it. */
import type { TileStatus } from './tileStatus';

export interface MarkerLocation {
  id: number;
  lat: number;
  lng: number;
  type: string;
  name: string;
  service?: string;
  /** Street address in plain words, for the marker's aria-label
   * (plan §3.1: name, service in plain words, address). */
  address?: string;
}

export interface MapOptions {
  center?: [number, number];
  zoom?: number;
  minZoom?: number;
  maxZoom?: number;
  /** Accessible name for the map region, announced once when the map
   * receives focus (S4.6). */
  ariaLabel?: string;
}

export interface MapProvider {
  init(containerId: string, options?: MapOptions): void;
  destroy(): void;
  addMarkers(locations: MarkerLocation[], colorMap: Record<string, string>): void;
  clearMarkers(): void;
  flyTo(lat: number, lng: number, zoom?: number): void;
  fitBounds(locations: Array<{ lat: number; lng: number }>, padding?: number): void;
  showRoute(fromLat: number, fromLng: number, toLat: number, toLng: number): Promise<void>;
  clearRoute(): void;
  highlightMarker(locationId: number): void;
  clearHighlight(): void;
  onMarkerClick(callback: (locationId: number) => void): void;
  /** Cluster activation at the maximum zoom (plan §3.2, S11.2): the
   * cluster cannot expand further, so activation moves focus to the
   * first list entry in that cluster. The provider reports the
   * cluster's member ids in list order; the page owns the list, so
   * it owns the focus. */
  onClusterFocusFirst(callback: (locationIds: number[]) => void): void;
  onMapMove(
    callback: (bounds: { north: number; south: number; east: number; west: number; zoom: number }) => void,
  ): void;
  /** Tile-load outcome (S4.8): the provider reports `ready` once a
   * tile has arrived, `failed` when the tiles in view all errored.
   * The wrapper shows the outcome in words. */
  onTileStatus(callback: (status: TileStatus) => void): void;
  getProviderName(): string;
}
