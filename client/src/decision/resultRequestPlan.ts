import type { DecisionGoal } from './journeyState';
import type { ItemCategory, ServiceType } from './searchParams';

/**
 * The activity list for one locations-API call (S8.14): the caller
 * sends the whole list in a single `getLocations` call with
 * `all=true`, instead of one call per activity. The `limit` on each
 * entry is the old per-activity fetch width, kept so the shape stays
 * as the tests pin it; the single call reads the whole set and the
 * page caps it after its own ordering (S3.1 rule).
 */
export interface ResultQuery {
  activity: string;
  limit: number;
}

/**
 * The reuse activity set (S5.1, #87): the eight ways a working item
 * can find its next use. `userWords` is what the visitor can do;
 * `placeWords` is what a provider that offers it does, for the
 * per-result line. The order is the acceptance order in the S5.1
 * backlog entry. Four of the eight have no providers in the preview
 * data (resale_sell, borrowing, lending, refill) — the results page
 * lists them as empty rather than hiding them, and the item→activity
 * mapping comes from the data itself: the category filter keeps only
 * the activities the data holds for the chosen item (clothing:
 * donation_drop/pick + resale_buy; tools: those plus renting;
 * electronics: donation_pick + resale_buy; shoes: none).
 *
 * Refill is provisional here: whether refill belongs under reuse is
 * Hubert's open Q1 on #75, still unanswered. It stays in the set
 * because the #75 draft mapping already puts it under reuse, and it
 * shows as "no providers" until he rules. If he rules it out, remove
 * this row.
 */
export interface ReuseActivity {
  activity: string;
  userWords: string;
  placeWords: string;
}

export const REUSE_ACTIVITIES: ReuseActivity[] = [
  { activity: 'donation_drop', userWords: 'Drop off a donation', placeWords: 'takes donations dropped off' },
  { activity: 'donation_pick', userWords: 'Have a donation picked up', placeWords: 'picks up donations' },
  { activity: 'resale_buy', userWords: 'Buy a used item', placeWords: 'sells used items' },
  { activity: 'resale_sell', userWords: 'Sell a used item', placeWords: 'buys used items' },
  { activity: 'borrowing', userWords: 'Borrow an item', placeWords: 'lets you borrow items' },
  { activity: 'renting', userWords: 'Rent an item', placeWords: 'rents items out' },
  { activity: 'lending', userWords: 'Lend an item out', placeWords: 'lends items out' },
  { activity: 'refill', userWords: 'Refill a container', placeWords: 'refills containers' },
];

/** The eight reuse activity names, in acceptance order. */
export const REUSE_ACTIVITY_NAMES: string[] = REUSE_ACTIVITIES.map((entry) => entry.activity);

/**
 * Service-type → activities mapping from the #75 contract draft.
 * repair → repair_free + repair_paid; reuse → the eight S5.1 reuse
 * activities (donation included: #87's reuse journey finds donation,
 * resale, and lending options, so the #75 draft's split of donation
 * into its own service-type does not hold for the journey — the
 * donate service-type keeps its own mapping for direct /search
 * links); donate → donation_drop + donation_pick.
 */
export const SERVICE_TYPE_ACTIVITIES: Record<ServiceType, string[]> = {
  repair: ['repair_free', 'repair_paid'],
  reuse: REUSE_ACTIVITY_NAMES,
  donate: ['donation_drop', 'donation_pick'],
};

export interface SearchQuery {
  activity: string;
  category?: string;
  limit: number;
}

/** The activity list for a service-type, like resultQueriesForGoal — one call carries the whole list (S8.14). */
export function resultQueriesForServiceType(
  serviceType: ServiceType,
  category?: ItemCategory,
): SearchQuery[] {
  return SERVICE_TYPE_ACTIVITIES[serviceType].map((activity) => ({
    activity,
    category,
    limit: 100,
  }));
}

export function resultQueriesForGoal(goal?: DecisionGoal): ResultQuery[] {
  switch (goal) {
    case 'reuse':
      // S5.1: the full reuse set, not donation only — the caller sends
      // the whole list in one call (S8.14), so no activity is starved
      // by a small per-activity slice. Activities with no providers
      // return nothing; the results page says so plainly.
      return REUSE_ACTIVITY_NAMES.map((activity) => ({ activity, limit: 100 }));
    case 'circular':
      return [
        { activity: 'donation_drop', limit: 25 },
        { activity: 'resale_sell', limit: 25 },
        { activity: 'lending', limit: 25 },
        { activity: 'renting', limit: 25 },
      ];
    case 'recycle':
      // S5.2: the data holds no 'recycle' activity at all (298
      // services: donation_drop/pick, resale_buy, renting,
      // repair_paid — nothing else), so this query returns nothing
      // today and the results page states the gap in plain words
      // (RecycleCoverage) instead of showing other providers as
      // recycling results. The query stays: when recycling providers
      // land in the data, the same path returns them and the adapter
      // already matches them ('recycle' activity, 'Recycling option').
      return [{ activity: 'recycle', limit: 100 }];
    default:
      // S3.1: the old per-activity fetch asked for the API maximum
      // (100), not 50 — with distance ordering the server returned
      // the nearest N per activity, so a 50-slice was the nearest 50
      // and starved a category (clothing repair fell from 22 options
      // to 8, all within 5 miles). The caller now reads the whole set
      // in one call (S8.14) and the page caps the final list at 100,
      // as the on-page notice says.
      return [
        { activity: 'repair_free', limit: 100 },
        { activity: 'repair_paid', limit: 100 },
      ];
  }
}
