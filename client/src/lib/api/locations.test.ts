import { afterEach, describe, expect, it, vi } from 'vitest';
import { geocodeZip, getAllLocations, getLocation, getNearbyLocations } from './locations';

// S4.3: /nearby now matches the list shape (services + total +
// distance_miles) and /geocode turns a ZIP into lat/lon from the
// server's centroid table. The fetch layer is stubbed here; the live
// shape is checked against the real server in the Playwright gates.
const LOCATION_ROW = {
  id: 1,
  name: 'Test Tailor',
  lat: 42.27,
  lon: -71.16,
  street: '1 Test St',
  city: 'Roslindale',
  state: 'MA',
  postcode: '02131',
  phone: null,
  email: null,
  website: null,
  opening_hours: null,
  rating: null,
  review_count: null,
  data_source: 'test',
  last_verified: null,
  distance_miles: 0.4,
  services: [{ id: 9, location_id: 1, activity: 'repair_paid', item_category: 'clothing' }],
};

function stubFetch(body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: () => Promise.resolve(body),
      text: () => Promise.resolve(JSON.stringify(body)),
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('geocodeZip (S4.3)', () => {
  it('returns the ZIP centre from /locations/geocode', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    stubFetch({ data: { zipcode: '02131', lat: 42.27, lon: -71.16, count: 12 } });
    const centre = await geocodeZip('02131');
    expect(centre).toEqual({ zipcode: '02131', lat: 42.27, lon: -71.16, count: 12 });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/locations/geocode?zipcode=02131'),
      expect.anything(),
    );
  });
});

describe('getNearbyLocations (S4.3)', () => {
  it('returns services, distanceMiles, and the total inside the radius', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    stubFetch({ data: [LOCATION_ROW], meta: { limit: 25, total: 3 } });
    const { data, meta } = await getNearbyLocations(42.27, -71.16, 8000);
    expect(meta).toEqual({ limit: 25, total: 3 });
    expect(data).toHaveLength(1);
    expect(data[0]?.name).toBe('Test Tailor');
    expect(data[0]?.distanceMiles).toBe(0.4);
    expect(data[0]?.services).toHaveLength(1);
  });
});

describe('getLocation with a merged location (S8.7)', () => {
  it('carries rating, review_count, and a recycle service through normalizeLocation', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    // A merged place as the API returns it: a Google rating as a pair
    // with its review count, and a recycle service from OSM.
    stubFetch({
      data: {
        ...LOCATION_ROW,
        id: 2,
        name: 'City Recycling Point',
        rating: 4.5,
        review_count: 120,
        services: [
          { id: 11, location_id: 2, activity: 'recycle', item_category: 'electronics' },
        ],
      },
    });
    const location = await getLocation(2);
    expect(location.name).toBe('City Recycling Point');
    expect(location.rating).toBe(4.5);
    expect(location.review_count).toBe(120);
    expect(location.activities).toContain('recycle');
  });

  it('leaves rating null when the merged place carries none', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    stubFetch({ data: LOCATION_ROW });
    const location = await getLocation(1);
    expect(location.rating).toBeNull();
    expect(location.review_count).toBeNull();
  });
});

describe('getAllLocations (S8.14)', () => {
  it('reads the whole directory in one call with all=true, no paging', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    stubFetch({ data: [LOCATION_ROW], meta: { page: 1, limit: 1, total: 1 } });
    const locations = await getAllLocations();
    expect(locations).toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/locations?all=true'),
      expect.anything(),
    );
  });
});

describe('sources carried through (S8.14)', () => {
  it('keeps the S8.8 provenance list on the normalized location', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    const sources = [
      { data_source: 'openstreetmap', data_source_id: 'node/123' },
      { data_source: 'google_places', data_source_id: 'ChIJ123' },
    ];
    stubFetch({ data: { ...LOCATION_ROW, sources } });
    const location = await getLocation(1);
    expect(location.sources).toEqual(sources);
  });

  it('leaves sources undefined when the response carries none', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    stubFetch({ data: LOCATION_ROW });
    const location = await getLocation(1);
    expect(location.sources).toBeUndefined();
  });
});
