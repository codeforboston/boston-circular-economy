import type { FeatureCollection, Point } from 'geojson';
import type { MarkerLocation } from './MapProviderInterface';

/** The one coordinate conversion (plan §3.1, §6; S11.2): the domain's
 * `lat`/`lon` becomes GeoJSON `[lon, lat]` here and nowhere else. A
 * coordinate-order swap is the likeliest silent bug in the map — it
 * puts every provider in the wrong place without an error — so this
 * function has its own test with a known Boston provider, and no
 * other file converts coordinates. */
export function toLngLat(lat: number, lng: number): [number, number] {
  return [lng, lat];
}

/** A result is mappable only with finite coordinates that are not
 * (0, 0): (0, 0) is the Atlantic off Ghana, never a Boston provider,
 * and plotting a result there would claim a place it is not. A
 * result without usable coordinates is listed, never mapped (plan
 * §3.1). */
export function hasUsableCoordinates(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);
}

/** The properties a provider feature carries: the marker's identity
 * (`id`, never rendered as user-facing text), the plain-words text
 * the marker announces, and the cost type that picks its colour. */
export interface ProviderFeatureProperties {
  id: number;
  name: string;
  address?: string;
  service?: string;
  type: string;
}

export type ProviderFeatureCollection = FeatureCollection<
  Point,
  ProviderFeatureProperties
>;

/** `MarkerLocation[]` → GeoJSON, through `toLngLat` only. Results
 * without usable coordinates are left out of the collection — they
 * stay in the list, they are never plotted at (0, 0) — and the order
 * of the input is kept, so the map's Tab order can follow the list
 * order. */
export function locationsToFeatureCollection(
  locations: MarkerLocation[],
): ProviderFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: locations
      .filter((loc) => hasUsableCoordinates(loc.lat, loc.lng))
      .map((loc) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: toLngLat(loc.lat, loc.lng),
        },
        properties: {
          id: loc.id,
          name: loc.name,
          address: loc.address,
          service: loc.service,
          type: loc.type,
        },
      })),
  };
}
