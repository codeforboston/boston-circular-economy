import type { MapProvider } from './MapProviderInterface';
import { MapLibreProvider } from './MapLibreProvider';

const PROVIDERS: Record<string, () => MapProvider> = {
  maplibre: () => new MapLibreProvider(),
};

export function createProvider(name = 'maplibre', _options?: Record<string, unknown>): MapProvider {
  const providerName = name.toLowerCase();

  const factory = PROVIDERS[providerName];
  if (!factory) {
    // No silent fallback (S4.8): an unknown name used to fall back to
    // the previous provider with only a console warning, so a caller
    // asking for a provider that does not exist got a different map
    // and no words about it. The only provider is MapLibre — the
    // previous provider was removed in S11.1, and the Google provider
    // was deleted in S4.2.
    throw new Error(`Map provider '${name}' is not available.`);
  }

  const provider = factory();
  // Basic validation that provider implements interface
  const requiredMethods = [
    'init',
    'destroy',
    'addMarkers',
    'clearMarkers',
    'flyTo',
    'fitBounds',
    'showRoute',
    'clearRoute',
    'highlightMarker',
    'clearHighlight',
    'onMarkerClick',
    'onClusterFocusFirst',
  ];

  for (const method of requiredMethods) {
    if (typeof (provider as any)[method] !== 'function') {
      throw new Error(`Provider '${name}' is missing required method '${method}'`);
    }
  }

  return provider;
}

export function getAvailableProviders(): string[] {
  return Object.keys(PROVIDERS);
}
