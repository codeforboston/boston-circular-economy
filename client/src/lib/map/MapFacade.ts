import type { MapProvider, MapOptions, MarkerLocation } from './MapProviderInterface';
import { createProvider, getAvailableProviders } from './MapProviderFactory';
import type { TileStatus } from './tileStatus';

// Singleton module state
let currentProviderName = 'maplibre';
let providerInstance: MapProvider | null = null;
// A map error used to be warned to the console and nothing else — a
// failed marker call left an empty map with no words (S4.8). The
// wrapper registers a handler here, and every swallowed call below
// reports to it as well as to the console, so the wrapper can say so
// in text.
let errorHandler: ((err: unknown) => void) | undefined;

function ensureProvider(): MapProvider {
  if (!providerInstance) {
    throw new Error('MapFacade not initialized. Call init() first.');
  }
  return providerInstance;
}

function reportError(e: unknown): void {
  console.warn(e);
  errorHandler?.(e);
}

export const MapFacade = {
  setProvider(name: string, options?: Record<string, unknown>): void {
    if (name === currentProviderName && providerInstance) return;

    if (providerInstance) {
      providerInstance.destroy();
    }

    currentProviderName = name;
    providerInstance = createProvider(name, options);
  },

  init(containerId: string, options?: MapOptions): void {
    if (!providerInstance) {
      providerInstance = createProvider(currentProviderName);
    }
    providerInstance.init(containerId, options);
  },

  destroy(): void {
    if (providerInstance) {
      providerInstance.destroy();
      providerInstance = null;
    }
  },

  /** Register the handler a failed map call reports to (S4.8). Pass
   * `undefined` to clear it — the wrapper does this when it unmounts,
   * so a late failure cannot set state on a gone map. */
  onError(handler: ((err: unknown) => void) | undefined): void {
    errorHandler = handler;
  },

  /** Tile-load outcome, passed through from the provider (S4.8).
   * The provider is created here if needed, as in `init` — the
   * wrapper registers this before it calls `init`, so no tile report
   * is missed. */
  onTileStatus(callback: (status: TileStatus) => void): void {
    if (!providerInstance) {
      providerInstance = createProvider(currentProviderName);
    }
    providerInstance.onTileStatus(callback);
  },

  addMarkers(locations: MarkerLocation[], colorMap: Record<string, string>): void {
    try {
      ensureProvider().addMarkers(locations, colorMap);
    } catch (e) {
      reportError(e);
    }
  },

  clearMarkers(): void {
    try {
      ensureProvider().clearMarkers();
    } catch (e) {
      reportError(e);
    }
  },

  flyTo(lat: number, lng: number, zoom?: number): void {
    try {
      ensureProvider().flyTo(lat, lng, zoom);
    } catch (e) {
      reportError(e);
    }
  },

  fitBounds(locations: Array<{ lat: number; lng: number }>, padding?: number): void {
    try {
      ensureProvider().fitBounds(locations, padding);
    } catch (e) {
      reportError(e);
    }
  },

  async showRoute(fromLat: number, fromLng: number, toLat: number, toLng: number): Promise<void> {
    try {
      await ensureProvider().showRoute(fromLat, fromLng, toLat, toLng);
    } catch (e) {
      reportError(e);
    }
  },

  clearRoute(): void {
    try {
      ensureProvider().clearRoute();
    } catch (e) {
      reportError(e);
    }
  },

  highlightMarker(locationId: number): void {
    try {
      ensureProvider().highlightMarker(locationId);
    } catch (e) {
      reportError(e);
    }
  },

  clearHighlight(): void {
    try {
      ensureProvider().clearHighlight();
    } catch (e) {
      reportError(e);
    }
  },

  onMarkerClick(callback: (locationId: number) => void): void {
    try {
      ensureProvider().onMarkerClick(callback);
    } catch (e) {
      reportError(e);
    }
  },

  onClusterFocusFirst(callback: (locationIds: number[]) => void): void {
    try {
      ensureProvider().onClusterFocusFirst(callback);
    } catch (e) {
      reportError(e);
    }
  },

  onMapMove(
    callback: (bounds: { north: number; south: number; east: number; west: number; zoom: number }) => void,
  ): void {
    try {
      ensureProvider().onMapMove(callback);
    } catch (e) {
      reportError(e);
    }
  },

  getProviderInfo(): { current: string; available: string[] } {
    return {
      current: currentProviderName,
      available: getAvailableProviders(),
    };
  },
};
