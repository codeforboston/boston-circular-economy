/* ── Shared Types for Boston Circular Economy ── */
/* Data-driven: the app renders whatever the API returns */

/**
 * A merged location as the locations API returns it (S8.7).
 *
 * This is the client-side mirror of the ETL pipeline's
 * `MergedLocation` (`packages/contracts/src/contracts/domain.py`),
 * via the server's `MergedLocation`
 * (`server/src/types/mergedLocation.ts`): ETL model -> server
 * response -> this type. One place in the directory, built from one
 * or more sources — not one source's view of a place. It carries
 * `rating` / `review_count`, and its services may carry the
 * `recycle` activity.
 *
 * The wire shape gains one field in this story: `sources`, the
 * full source list from S8.8 provenance (preferred source first).
 * Two honest limits, both recorded, not smoothed over:
 * - `data_source` is the preferred source (Google first) — the
 *   stable lookup key, not the sole origin of the place. The
 *   `sources` list names every source the place came from.
 * - `rating` / `review_count` are null for every row today: no
 *   dev.db row carries them. The fields are on the type so a rating
 *   can flow end to end once a source reports one.
 */
export interface MergedLocation {
  id: number;
  data_source_id: string;
  data_source: string;
  /**
   * Every source record this place came from (S8.8 provenance),
   * preferred source first, from the `location_sources` join
   * table. Optional: responses from a server built before S8.8
   * do not carry it.
   */
  sources?: { data_source: string; data_source_id: string }[];
  name: string;
  lat: number;
  lon: number;
  street?: string;
  city?: string;
  state?: string;
  postcode?: string;
  phone?: string;
  website?: string;
  opening_hours?: string;
  rating?: number;
  review_count?: number;
  is_active: number;
  created_at: string;
  updated_at: string;
  last_verified?: string;
  // Joined from services table on detail endpoint
  services?: Service[];
  /** Straight-line distance in miles from the search ZIP centre (S1.2); present on list responses sent with a ZIP code, with or without a radius (S3.1). */
  distance_miles?: number;
}

/** Raw location record from the API — the old name for MergedLocation, kept so existing imports keep working. */
export type LocationRaw = MergedLocation;

/** Service record from the API */
export interface Service {
  id: number;
  location_id: number;
  activity: string;
  item_category: string;
  /** Cost to the user (S4.7): 'free' | 'paid', or null when the activity
   * carries no cost. The server derives it from the activity. */
  cost_tier?: string | null;
  description?: string;
}

/** What a provider costs, from all of its services at once (S4.7).
 * 'mixed' means some services are free and some are paid — one colour
 * cannot say that, so the marker shows both. */
export type CostKind = 'free' | 'paid' | 'mixed' | 'unknown';

/** Cost of one activity, from the activity name alone. This mirrors the
 * server's `cost_tier` derivation in `server/src/db/migrations.ts` and
 * is only a fallback for responses that carry no `cost_tier` — the DB
 * value wins whenever it is present. Unknown activities return
 * undefined, which reads as "cost to confirm", never as free or paid. */
export function tierForActivity(activity: string): 'free' | 'paid' | undefined {
  if (activity === 'repair_free' || activity.startsWith('donation_')) return 'free';
  if (activity === 'repair_paid' || activity === 'resale_buy' || activity === 'renting')
    return 'paid';
  return undefined;
}

/** Cost kind of a set of services: free when every priced service is
 * free, paid when every priced service is paid, mixed when both appear,
 * unknown when no service carries a cost — or when any service's cost
 * is unknown. The last clause is strict on purpose: the results page
 * already promises "we will not label an unknown price as free", so a
 * set with one unpriced service is never called free, even when the
 * rest are. In the current data every service carries a tier, so no
 * location changes kind on this clause. */
export function costKindForServices(services: Service[] | undefined): CostKind {
  const tiers = (services ?? []).map(
    (service) => service.cost_tier ?? tierForActivity(service.activity),
  );
  if (tiers.length === 0 || tiers.some((tier) => tier !== 'free' && tier !== 'paid'))
    return 'unknown';
  const hasFree = tiers.includes('free');
  const hasPaid = tiers.includes('paid');
  if (hasFree && hasPaid) return 'mixed';
  return hasFree ? 'free' : 'paid';
}

/**
 * Display text for a provider's verification date (S8.2). The line is
 * always shown on provider detail — a listing with no date says so
 * instead of hiding the line, so the reader can tell the date is
 * missing rather than wonder whether the page failed to load it.
 *
 * A dated listing shows the plain calendar date ("October 14, 2020"),
 * never a relative age ("5 years ago"): a relative age goes stale
 * between visits and needs a reference date to mean anything, while
 * the plain date is exact and lets the reader judge freshness. Old
 * dates stay visible as they are — an old date is a fact about the
 * listing, not a reason to hide it. A value that is not a date at all
 * is shown as stored, never dropped.
 */
export function formatLastVerified(lastVerified: string | null | undefined): string {
  if (!lastVerified) return 'Last checked: not recorded';
  const parsed = new Date(`${lastVerified}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return `Last checked: ${lastVerified}`;
  return `Last checked: ${parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })}`;
}

/** Normalized location for the UI (transformed from LocationRaw) */
export interface Location {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  type: string;
  activities: string[];
  cost_tier?: string;
  hours?: string;
  phone?: string;
  website?: string;
  rating?: number;
  review_count?: number;
  description?: string;
  features?: string[];
  source?: string;
  co2_saved?: number;
  credits?: number;
  helped_count?: number;
  mbta_line?: string;
  mbta_station?: string;
  walk_minutes?: number;
  material_categories?: string[];
  services?: Service[];
  last_verified?: string;
  /** Straight-line distance in miles from the search ZIP centre (S1.2). */
  distanceMiles?: number;
  /**
   * Every source record this place came from (S8.8 provenance),
   * preferred source first — carried through from the store read
   * (S8.14), not dropped by normalization.
   */
  sources?: { data_source: string; data_source_id: string }[];
}

/** Transform a merged API location to the UI location type */
export function normalizeLocation(raw: MergedLocation): Location {
  const addressParts = [raw.street, raw.city, raw.state, raw.postcode].filter(Boolean);
  const activities = raw.services ? [...new Set(raw.services.map((s) => s.activity))] : [];
  // The location's own tier is only set when every service agrees on
  // it. A provider with both free and paid services has no single tier
  // — the first service's tier would be a lie about the rest — so
  // mixed and unknown locations carry no cost_tier, and their cards
  // say so through the type instead.
  const kind = costKindForServices(raw.services);
  const costTier = kind === 'free' || kind === 'paid' ? kind : undefined;

  return {
    id: raw.id,
    name: raw.name || 'Unknown Location',
    address: addressParts.join(', ') || 'Address not available',
    lat: raw.lat,
    lng: raw.lon, // API uses 'lon', UI uses 'lng'
    type: inferType(raw),
    activities,
    cost_tier: costTier,
    hours: raw.opening_hours,
    phone: raw.phone,
    website: raw.website,
    rating: raw.rating,
    review_count: raw.review_count,
    source: raw.data_source,
    services: raw.services,
    last_verified: raw.last_verified,
    distanceMiles: raw.distance_miles,
    sources: raw.sources,
  };
}

/** Infer location type from its services' cost tiers (S4.7).
 * The old rule read `cost_tier` off the services, but no such value
 * ever reached the client, so it fell through to the data source —
 * every OpenStreetMap row became 'community', which the legend read as
 * "Free / Community". A tailor charging for repairs showed as free.
 * The type is now the cost kind of all of the location's services:
 * all free is community, all paid is professional, both is mixed, and
 * no priced service is unknown. The data source is never cost. */
function inferType(raw: LocationRaw): string {
  if (raw.data_source === 'bcyf' || raw.name?.toLowerCase().includes('bcyf')) {
    return 'bcyf';
  }
  const kind = costKindForServices(raw.services);
  if (kind === 'free') return 'community';
  if (kind === 'paid') return 'professional';
  if (kind === 'mixed') return 'mixed';
  return 'unknown';
}

/** An activity log entry */
export interface Activity {
  id: number;
  date: string;
  action: string;
  item: string;
  location_id?: number;
  location_name?: string;
  co2_saved: number;
  savings: number;
  credits: number;
  notes?: string;
}

/** Aggregated impact statistics */
export interface ImpactStats {
  items_diverted: number;
  co2_prevented: number;
  money_saved: number;
  credits_earned: number;
}

/** MBTA transit line filter option */
export interface MBTALine {
  key: string;
  label: string;
  color: string;
}

export const MBTA_LINES: MBTALine[] = [
  { key: 'all', label: 'All MBTA Lines', color: '#64748B' },
  { key: 'orange', label: 'Orange Line', color: '#ED8B00' },
  { key: 'red', label: 'Red Line', color: '#DA291C' },
  { key: 'green', label: 'Green Line', color: '#00843D' },
  { key: 'blue', label: 'Blue Line', color: '#003DA5' },
  { key: 'mattapan', label: 'Mattapan Trolley', color: '#DA291C' },
];

/** Map marker colour by location type (S4.7). The colours are cost:
 * green is free, blue is paid, grey is cost to confirm. 'mixed' is not
 * a third colour — it is half green and half blue, so the dot itself
 * shows both costs and the meaning never rests on hue alone. Clusters
 * stay Fleet Charles Blue: a cluster groups providers of different
 * costs, so no cost colour would be true of it. */
export const MARKER_COLORS: Record<string, string> = {
  community: '#059669',
  professional: '#3B82F6',
  mixed: 'linear-gradient(135deg, #059669 50%, #3B82F6 50%)',
  unknown: '#64748B',
  bcyf: '#7C3AED',
  default: '#64748B',
};

/** Map marker labels for the legend (S4.7). Plain cost words, the same
 * words the results list uses for its cost groups (Free / Paid / Cost
 * to confirm) — "Paid / Professional" is gone, because the data holds
 * cost, not a provider kind, and a paid thrift shop is not a
 * professional repair service. */
export const MARKER_LABELS: Record<string, string> = {
  community: 'Free',
  professional: 'Paid',
  mixed: 'Free and paid',
  unknown: 'Cost to confirm',
  bcyf: 'BCYF Center',
};

/** Plain-words names for the service activities in the data, for
 * spoken announcements (S4.6, Issue #74): the stored values are
 * machine words like `repair_paid`, which a screen reader would read
 * as written. Unknown values fall back to the same words with the
 * underscores read as spaces. */
export const ACTIVITY_LABELS: Record<string, string> = {
  donation_drop: 'donation drop-off',
  donation_pick: 'donation pick-up',
  repair_paid: 'paid repair',
  resale_buy: 'buy second-hand',
  renting: 'renting',
};

/** Plain-words cost words for the marker types, for announcements.
 * 'mixed' says both costs out loud; 'unknown' adds nothing, because
 * the cost is not stated anywhere. */
const MARKER_TYPE_WORDS: Record<string, string> = {
  community: 'free',
  professional: 'paid',
  mixed: 'some free, some paid',
  bcyf: 'BCYF center',
};

/** Plain-words cost words for the results cost groups, for marker
 * announcements on the results map (S4.7): the marker there colours by
 * the option's cost group, so it announces that group's cost word. */
export const COST_GROUP_WORDS: Record<string, string> = {
  free: 'free',
  paid: 'paid',
  unknown: 'cost to confirm',
};

/** Plain-words service text for one provider: its activities, then
 * its cost word when no activity already says it. This is the service
 * half of a marker announcement (S4.6): "Goodwill — donation
 * drop-off, free". */
export function serviceText(activities: string[], type: string): string {
  const parts = activities.map((activity) => ACTIVITY_LABELS[activity] ?? activity.replace(/_/g, ' '));
  const costWord = MARKER_TYPE_WORDS[type];
  if (costWord && !parts.some((part) => part.includes(costWord))) parts.push(costWord);
  return parts.join(', ');
}
