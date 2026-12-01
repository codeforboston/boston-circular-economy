/**
 * Locations API resource for Boston Circular Economy.
 * @module api/locations
 */

import type { MergedLocation, Location } from '../types';
import { normalizeLocation } from '../types';
import { API_BASE, fetchJSON, type PaginatedResponse } from './client';

/**
 * Optional filters for querying locations.
 * @category Client
 */
export interface LocationFilters {
  page?: number;
  limit?: number;
  activity?: string;
  category?: string;
  data_source?: string;
  /** Five-digit ZIP code; the server works out each location's straight-line distance from its centre. With `radius` it also filters to that radius; without one it does not filter (S3.1). */
  zipcode?: string;
  /** Search radius in miles (at most 50); requires `zipcode`. */
  radius?: number;
  /** Service type from the #75 contract: repair, reuse, or donate. */
  'service-type'?: string;
  /**
   * Return every match in one store read, no paging (S8.14). Explore
   * and the results page use it: they show the whole set and cap it
   * after their own ordering, so a per-page slice would hide providers
   * the page must still show (S3.1 rule). The paged cap of 100 still
   * applies to every other call.
   */
  all?: boolean;
}

/**
 * Fetches a paginated list of locations based on provided filters.
 * @category Client
 * @param filters - The filters to apply (page, limit, activity, category, data_source).
 * @returns A promise that resolves to paginated locations and metadata.
 * @example
 * const { data, meta } = await getLocations({ page: 1, limit: 10, activity: 'repair' });
 */
export async function getLocations(
  filters: LocationFilters = {},
): Promise<{ data: Location[]; meta: { page: number; limit: number; total: number } }> {
  const params = new URLSearchParams();
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.activity) params.set('activity', filters.activity);
  if (filters.category) params.set('category', filters.category);
  if (filters.data_source) params.set('data_source', filters.data_source);
  if (filters.zipcode) params.set('zipcode', filters.zipcode);
  if (filters.radius !== undefined) params.set('radius', String(filters.radius));
  if (filters['service-type']) params.set('service-type', filters['service-type']);
  if (filters.all) params.set('all', 'true');

  const qs = params.toString();
  const raw = await fetchJSON<PaginatedResponse<MergedLocation>>(
    `${API_BASE}/locations${qs ? '?' + qs : ''}`,
  );

  return {
    data: raw.data.map(normalizeLocation),
    meta: raw.meta,
  };
}

/**
 * Fetches all locations in one store read (S8.14). Explore needs the
 * whole directory for its list and its map, and paging through it was
 * a second query path around the store — one call with `all=true`
 * returns the full set, each location with its services and sources.
 * @category Client
 * @returns A promise that resolves to an array of all locations.
 * @see getLocations
 * @example
 * const allLocations = await getAllLocations();
 */
export async function getAllLocations(): Promise<Location[]> {
  const res = await getLocations({ all: true });
  return res.data;
}

/**
 * Fetches a single location by its unique ID.
 * @category Client
 * @param id - The unique identifier of the location.
 * @returns A promise that resolves to the normalized location.
 * @example
 * const location = await getLocation(123);
 */
export async function getLocation(id: number): Promise<Location> {
  const raw = await fetchJSON<{ data: MergedLocation }>(`${API_BASE}/locations/${id}`);
  return normalizeLocation(raw.data);
}

/**
 * Fetches locations within a specific radius of a given latitude and longitude.
 * The response matches the list shape (S4.3): each location carries its
 * services and its straight-line distance in miles (`distanceMiles`),
 * and `meta.total` counts every location inside the radius, not just
 * the page returned.
 * @category Client
 * @param lat - The latitude coordinate.
 * @param lng - The longitude coordinate.
 * @param radiusM - The search radius in meters (defaults to 2000).
 * @returns A promise that resolves to nearby locations and metadata.
 * @example
 * const nearby = await getNearbyLocations(42.3601, -71.0589, 5000);
 */
export async function getNearbyLocations(
  lat: number,
  lng: number,
  radiusM: number = 2000,
): Promise<{ data: Location[]; meta: { limit: number; total: number } }> {
  const raw = await fetchJSON<{
    data: MergedLocation[];
    meta: { limit: number; total: number };
  }>(`${API_BASE}/locations/nearby?lat=${lat}&lng=${lng}&radius_m=${radiusM}`);
  return { data: raw.data.map(normalizeLocation), meta: raw.meta };
}

/**
 * Turns a five-digit ZIP into lat/lon from the server's centroid table
 * (S4.3) — the mean lat/lon of the locations the listings hold under
 * that postcode. No third-party call, no key. A ZIP the listings do
 * not cover is an error, not a made-up point.
 * @category Client
 * @param zipcode - The five-digit ZIP code.
 * @returns A promise that resolves to the ZIP's centre and how many listed locations it is averaged from.
 * @example
 * const centre = await geocodeZip('02131');
 */
export async function geocodeZip(
  zipcode: string,
): Promise<{ zipcode: string; lat: number; lon: number; count: number }> {
  const raw = await fetchJSON<{
    data: { zipcode: string; lat: number; lon: number; count: number };
  }>(`${API_BASE}/locations/geocode?zipcode=${encodeURIComponent(zipcode)}`);
  return raw.data;
}
