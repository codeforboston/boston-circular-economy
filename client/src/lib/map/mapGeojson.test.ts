import { describe, expect, it } from 'vitest';
import {
  hasUsableCoordinates,
  locationsToFeatureCollection,
  toLngLat,
} from './mapGeojson';
import type { MarkerLocation } from './MapProviderInterface';

// Known Boston provider (dev.db row 1): Goodwill, 42.3947393,
// -71.1216433. GeoJSON order is [lon, lat] — a swap would put it in
// the Atlantic off West Africa with no error.
const GOODWILL: MarkerLocation = {
  id: 1,
  lat: 42.3947393,
  lng: -71.1216433,
  type: 'community',
  name: 'Goodwill',
  service: 'donation drop-off, free',
  address: '1010 Massachusetts Ave, Boston, MA',
};

describe('toLngLat', () => {
  it('returns [lon, lat] for a known Boston provider', () => {
    expect(toLngLat(GOODWILL.lat, GOODWILL.lng)).toEqual([-71.1216433, 42.3947393]);
  });

  it('does not return [lat, lon]', () => {
    const [first] = toLngLat(GOODWILL.lat, GOODWILL.lng);
    expect(first).toBeLessThan(0);
  });
});

describe('hasUsableCoordinates', () => {
  it('accepts a real Boston position', () => {
    expect(hasUsableCoordinates(42.3601, -71.0589)).toBe(true);
  });

  it('rejects (0, 0)', () => {
    expect(hasUsableCoordinates(0, 0)).toBe(false);
  });

  it('rejects NaN and Infinity', () => {
    expect(hasUsableCoordinates(Number.NaN, -71.0589)).toBe(false);
    expect(hasUsableCoordinates(42.3601, Number.POSITIVE_INFINITY)).toBe(false);
  });
});

describe('locationsToFeatureCollection', () => {
  it('converts through toLngLat and keeps list order', () => {
    const second: MarkerLocation = {
      id: 2,
      lat: 42.312046,
      lng: -71.1140475,
      type: 'community',
      name: 'Goodwill',
    };
    const collection = locationsToFeatureCollection([GOODWILL, second]);
    expect(collection.type).toBe('FeatureCollection');
    expect(collection.features).toHaveLength(2);
    expect(collection.features[0].geometry.coordinates).toEqual([
      -71.1216433, 42.3947393,
    ]);
    expect(collection.features[0].properties).toMatchObject({
      id: 1,
      name: 'Goodwill',
      address: '1010 Massachusetts Ave, Boston, MA',
      service: 'donation drop-off, free',
    });
    expect(collection.features[1].geometry.coordinates).toEqual([
      -71.1140475, 42.312046,
    ]);
  });

  it('leaves results without usable coordinates out, never at (0, 0)', () => {
    const unmapped: MarkerLocation = {
      id: 3,
      lat: 0,
      lng: 0,
      type: 'unknown',
      name: 'No fixed address',
    };
    const collection = locationsToFeatureCollection([GOODWILL, unmapped]);
    expect(collection.features).toHaveLength(1);
    expect(collection.features[0].properties.id).toBe(1);
    expect(
      collection.features.some(
        (f) => f.geometry.coordinates[0] === 0 && f.geometry.coordinates[1] === 0,
      ),
    ).toBe(false);
  });
});
