import type { Location, Service } from '../lib/types';
import { costKindForServices } from '../lib/types';
import { itemCategory, type DecisionGoal, type JourneyState, type RepairItem } from './journeyState';
import { REUSE_ACTIVITIES, SERVICE_TYPE_ACTIVITIES } from './resultRequestPlan';
import type { ItemCategory, ServiceType } from './searchParams';


export type CostGroup = 'free' | 'paid' | 'unknown';


export interface RepairOption {
  id: string;
  locationId: number;
  name: string;
  optionType:
    | 'Community provider'
    | 'Repair provider'
    | 'Reuse provider'
    | 'Donation provider'
    | 'Circular option'
    | 'Recycling option';
  costGroup: CostGroup;
  address: string;
  distance: string;
  timing: string;
  activities: string[];
  /** Item categories this option is listed for, from its services —
   * the coverage lists count per category from these, so a place
   * listed for electronics only never counts under clothing (S5.2). */
  categories: string[];
  /**
   * Acceptance note (S5.4), shown on the result card and the detail
   * page: one line per item category the visitor chose — "Takes
   * clothing or textiles" where the provider's services list that
   * category, "Electronics: not confirmed — call first" where they
   * do not. The note comes only from `services.item_category`: the
   * preview data holds no other acceptance field (no notes, no
   * accepted-items text, no flags), so nothing here is invented, and
   * a category the source does not confirm is never presented as
   * accepted. Where the visitor chose no category ("Other item") the
   * note says acceptance is not confirmed and to call first — the
   * results are unfiltered, so no provider is presented as a match
   * for the item.
   */
  acceptedItems: string;
  phone?: string;
  website?: string;
  source: string;
  lastVerified: string;
  coordinates: { lat: number; lng: number };
}


function serviceMatchesGoal(service: Service, goal?: DecisionGoal): boolean {
  switch (goal) {
    case 'reuse':
      // S5.1: the full reuse set — donation, resale, borrowing,
      // renting, lending, refill — not donation only.
      return REUSE_ACTIVITIES.some((entry) => entry.activity === service.activity);
    case 'circular':
      return (
        service.activity.startsWith('donation_') ||
        service.activity.startsWith('resale_') ||
        service.activity === 'lending' ||
        service.activity === 'renting'
      );
    case 'recycle':
      return service.activity === 'recycle';
    default:
      return service.activity.startsWith('repair_');
  }
}


function relevantServices(services: Service[], journey: JourneyState): Service[] {
  const selectedCategories = journey.items
    .map((item) => itemCategory(item.type))
    .filter((category): category is string => Boolean(category));


  const goalServices = services.filter((service) => serviceMatchesGoal(service, journey.goal));
  if (selectedCategories.length === 0) return goalServices;
  return goalServices.filter((service) => selectedCategories.includes(service.item_category));
}


/** Cost group of the services relevant to this search (S4.7). The
 * group reads `cost_tier` when the services carry it, and falls back
 * to the activity name when they do not — the same derivation, in
 * `tierForActivity`. A set with both free and paid services is
 * 'unknown': the cost depends on which service the user takes, so no
 * single group is true of it, and the card lists the services. */
function costGroupFor(services: Service[]): CostGroup {
  const kind = costKindForServices(services);
  if (kind === 'free') return 'free';
  if (kind === 'paid') return 'paid';
  return 'unknown';
}


function optionTypeFor(goal?: DecisionGoal, costGroup?: CostGroup): RepairOption['optionType'] {
  if (goal === 'reuse') return 'Reuse provider';
  if (goal === 'circular') return 'Circular option';
  if (goal === 'recycle') return 'Recycling option';
  return costGroup === 'free' ? 'Community provider' : 'Repair provider';
}


function sourceLabel(source?: string): string {
  if (!source) return 'Source not provided';
  if (source === 'openstreetmap') return 'OpenStreetMap preview listing';
  if (source === 'bcyf') return 'Boston Centers for Youth & Families preview listing';
  return `${source.replace(/_/g, ' ')} preview listing`;
}


function safeWebsiteUrl(website?: string): string | undefined {
  if (!website) return undefined;
  try {
    const parsed = new URL(website);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}


function normalizeIdentityValue(value: string): string {
  return value.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}


function canonicalProviderKey(option: RepairOption): string {
  return [
    normalizeIdentityValue(option.name),
    normalizeIdentityValue(option.address),
    option.optionType,
    option.costGroup,
  ].join('|');
}


/**
 * The item categories the visitor chose, in item order, deduped —
 * "Television" and "Computer or phone" both map to electronics, so
 * they make one note, not two. An item with no category ("Other
 * item") adds nothing: the note for it is the unconfirmed line.
 */
export function chosenCategories(items: RepairItem[]): string[] {
  const chosen: string[] = [];
  for (const item of items) {
    const category = itemCategory(item.type);
    if (category && !chosen.includes(category)) chosen.push(category);
  }
  return chosen;
}

/**
 * The acceptance note for one provider (S5.4): one part per chosen
 * category. A category the provider's goal-relevant services list
 * reads "Takes …"; a chosen category they do not list reads
 * "…: not confirmed — call first". With no chosen category the
 * provider cannot be confirmed for the item at all, so the whole
 * note is the unconfirmed line — the results are unfiltered for
 * "Other item", and the note says so instead of presenting the
 * provider as a match.
 */
export function acceptanceNoteForCategories(
  chosen: string[],
  providerCategories: string[],
): string {
  if (chosen.length === 0) {
    return 'Acceptance is not confirmed — call first: the preview data does not say whether this place takes your item.';
  }
  return chosen
    .map((category) => {
      const words = RECYCLE_CATEGORY_WORDS[category] ?? category;
      return providerCategories.includes(category)
        ? `Takes ${words.charAt(0).toLowerCase() + words.slice(1)}`
        : `${words}: not confirmed — call first`;
    })
    .join('; ');
}

export function adaptRepairOptions(locations: Location[], journey: JourneyState): RepairOption[] {
  const options = locations.flatMap((location) => {
    const services = relevantServices(location.services ?? [], journey);
    if (services.length === 0) return [];


    const categories = [...new Set(services.map((service) => service.item_category))];
    const costGroup = costGroupFor(services);
    return [
      {
        id: `location-${location.id}`,
        locationId: location.id,
        name: location.name,
        optionType: optionTypeFor(journey.goal, costGroup),
        costGroup,
        address: location.address,
        distance:
          location.distanceMiles !== undefined
            ? `${location.distanceMiles.toFixed(1)} ${location.distanceMiles === 1 ? 'mile' : 'miles'} away`
            : 'Distance not available in preview data',
        timing: location.hours || 'Hours not provided — contact before visiting',
        acceptedItems: acceptanceNoteForCategories(
          chosenCategories(journey.items),
          categories,
        ),
        activities: services.map((service) => service.activity),
        categories,
        phone: location.phone,
        website: safeWebsiteUrl(location.website),
        source: sourceLabel(location.source),
        lastVerified: location.last_verified || 'Verification date not available',
        coordinates: { lat: location.lat, lng: location.lng },
      } satisfies RepairOption,
    ];
  });


  const uniqueOptions = [...new Map(
    options.map((option) => [canonicalProviderKey(option), option]),
  ).values()];

  // Nearest first inside each cost group (S3.1 ordering rule). The
  // travel step's willing distance orders without hiding: providers
  // within it come first, farther ones still appear after them. A
  // location with no distance sorts after the ones that have one.
  const groupOrder: Record<CostGroup, number> = { free: 0, paid: 1, unknown: 2 };
  const distanceByLocationId = new Map(
    locations.map((location) => [location.id, location.distanceMiles]),
  );
  const distanceOf = (option: RepairOption): number =>
    distanceByLocationId.get(option.locationId) ?? Number.POSITIVE_INFINITY;
  const withinLimit = (option: RepairOption): number => {
    if (journey.willingDistance === undefined) return 0;
    const distance = distanceByLocationId.get(option.locationId);
    return distance !== undefined && distance <= journey.willingDistance ? 0 : 1;
  };

  return uniqueOptions.sort((a, b) => {
    if (journey.priority === 'time') {
      const timingDifference =
        Number(a.timing.includes('not provided')) - Number(b.timing.includes('not provided'));
      if (timingDifference !== 0) return timingDifference;
    }
    return (
      groupOrder[a.costGroup] - groupOrder[b.costGroup] ||
      withinLimit(a) - withinLimit(b) ||
      distanceOf(a) - distanceOf(b) ||
      a.name.localeCompare(b.name)
    );
  });
}

function optionTypeForServiceType(
  serviceType: ServiceType,
  costGroup?: CostGroup,
): RepairOption['optionType'] {
  if (serviceType === 'reuse') return 'Reuse provider';
  if (serviceType === 'donate') return 'Donation provider';
  return costGroup === 'free' ? 'Community provider' : 'Repair provider';
}

/**
 * Adapt locations for the /search route: driven by the URL's service-type
 * and category, not by journey/sessionStorage state. A location matches
 * when any of its services has an activity in the service-type mapping
 * and (when a category was given) that item category.
 */
export function adaptSearchOptions(
  locations: Location[],
  serviceType: ServiceType,
  category?: ItemCategory,
): RepairOption[] {
  const activities = SERVICE_TYPE_ACTIVITIES[serviceType];
  const options = locations.flatMap((location) => {
    const services = (location.services ?? []).filter(
      (service) =>
        activities.includes(service.activity) &&
        (category === undefined || service.item_category === category),
    );
    if (services.length === 0) return [];

    const categories = [...new Set(services.map((service) => service.item_category))];
    const costGroup = costGroupFor(services);
    return [
      {
        id: `location-${location.id}`,
        locationId: location.id,
        name: location.name,
        optionType: optionTypeForServiceType(serviceType, costGroup),
        costGroup,
        address: location.address,
        distance:
          location.distanceMiles !== undefined
            ? `${location.distanceMiles.toFixed(1)} ${location.distanceMiles === 1 ? 'mile' : 'miles'} away`
            : 'Distance not available in preview data',
        timing: location.hours || 'Hours not provided — contact before visiting',
        // S5.4: with a category the option exists only because a
        // service lists it, so the note confirms it; with no
        // category the results are unfiltered, so the note says
        // acceptance is not confirmed instead of implying a match.
        acceptedItems: acceptanceNoteForCategories(
          category === undefined ? [] : [category],
          categories,
        ),
        activities: services.map((service) => service.activity),
        categories,
        phone: location.phone,
        website: safeWebsiteUrl(location.website),
        source: sourceLabel(location.source),
        lastVerified: location.last_verified || 'Verification date not available',
        coordinates: { lat: location.lat, lng: location.lng },
      } satisfies RepairOption,
    ];
  });

  const uniqueOptions = [
    ...new Map(options.map((option) => [canonicalProviderKey(option), option])).values(),
  ];

  const groupOrder: Record<CostGroup, number> = { free: 0, paid: 1, unknown: 2 };
  // Nearest first inside each cost group (S3.1 ordering rule); a location
  // with no distance sorts after the ones that have one.
  const distanceByLocationId = new Map(
    locations.map((location) => [location.id, location.distanceMiles]),
  );
  const distanceOf = (option: RepairOption): number =>
    distanceByLocationId.get(option.locationId) ?? Number.POSITIVE_INFINITY;
  return uniqueOptions.sort(
    (a, b) =>
      groupOrder[a.costGroup] - groupOrder[b.costGroup] ||
      distanceOf(a) - distanceOf(b) ||
      a.name.localeCompare(b.name),
  );
}


export function optionFacts(option: RepairOption): string[] {
  const cost =
    option.costGroup === 'free'
      ? 'Listed as free'
      : option.costGroup === 'paid'
        ? 'Paid service; price not provided'
        : 'Cost not provided';
  return [cost, option.distance, option.timing, option.acceptedItems];
}

/**
 * What this place does, in plain words (S5.1): one sentence from the
 * reuse activities it offers, in acceptance order — "Takes donations
 * dropped off; sells used items". Only reuse activities have place
 * words, so a repair or recycling option returns undefined and its
 * facts stay unchanged. An activity the list does not know is left
 * out rather than guessed.
 */
export function reuseActivitySentence(activities: string[]): string | undefined {
  const words = REUSE_ACTIVITIES.filter((entry) => activities.includes(entry.activity)).map(
    (entry) => entry.placeWords,
  );
  const unique = [...new Set(words)];
  if (unique.length === 0) return undefined;
  // The fragments start lowercase; the sentence capitalises its first
  // letter, so "takes donations dropped off; sells used items" reads
  // as one sentence.
  const sentence = unique.join('; ');
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

/**
 * How many of these options offer each reuse activity (S5.1): a
 * place that offers two ways counts under both. The counts come from
 * the options actually shown, so they already reflect the item's
 * category filter — a way with no providers for this item counts
 * zero here, and the coverage list says so.
 */
export function countOptionsByActivity(options: RepairOption[]): Map<string, number> {
  const counts = new Map<string, number>(
    REUSE_ACTIVITIES.map((entry) => [entry.activity, 0]),
  );
  for (const option of options) {
    for (const activity of new Set(option.activities)) {
      if (counts.has(activity)) counts.set(activity, (counts.get(activity) ?? 0) + 1);
    }
  }
  return counts;
}

/**
 * How many of these options take each item category for recycling
 * (S5.2). The count comes from the option's own categories, so a
 * place listed for electronics only never counts under clothing.
 * Only the 'recycle' activity counts — a donation or repair service
 * on the same place is not a recycling provider. A category no
 * option serves counts zero, and the coverage list says so.
 */
export function countRecycleOptionsByCategory(options: RepairOption[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const option of options) {
    if (!option.activities.includes('recycle')) continue;
    for (const category of new Set(option.categories)) {
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }
  return counts;
}

/** Plain words for a service category, as the items step names it. */
export const RECYCLE_CATEGORY_WORDS: Record<string, string> = {
  clothing: 'Clothing or textiles',
  electronics: 'Electronics',
  shoes: 'Shoes',
  tools: 'Tools',
};

export interface RecycleCoverageRow {
  label: string;
  count: number;
}

/**
 * One coverage row per item the visitor chose (S5.2): the item's
 * category in plain words, with how many recycling providers in
 * these results take it. An item with no category ("Other item") is
 * not filtered by the adapter, so its row counts every recycling
 * provider shown — the same leniency as the results themselves.
 * Today every count is zero: the preview data holds no 'recycle'
 * activity at all, so the rows read as "no providers" and the page
 * states the gap instead of showing other providers as recycling
 * results. When recycling providers land in the data, the counts
 * rise on their own and no row is hidden.
 */
export function recycleCoverageRows(
  items: RepairItem[],
  options: RepairOption[],
): RecycleCoverageRow[] {
  const counts = countRecycleOptionsByCategory(options);
  const totalRecycle = options.filter((option) => option.activities.includes('recycle')).length;
  const rows: RecycleCoverageRow[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const category = itemCategory(item.type);
    if (category) {
      if (seen.has(category)) continue;
      seen.add(category);
      rows.push({
        label: RECYCLE_CATEGORY_WORDS[category] ?? category,
        count: counts.get(category) ?? 0,
      });
    } else {
      const label = item.type.trim() || 'Your item';
      if (seen.has(`item:${label}`)) continue;
      seen.add(`item:${label}`);
      rows.push({ label, count: totalRecycle });
    }
  }
  return rows;
}

