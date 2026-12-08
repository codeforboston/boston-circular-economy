/**
 * Decide state in the URL (#103, S1.4) — parameter parsing and validation
 * for the five decide routes (/decision/goal, items, recommendation,
 * preferences, travel).
 *
 * The URL is the shareable form of the journey; sessionStorage
 * (journeyState.ts) stays the write-through cache. Precedence is stated,
 * not implied: a valid URL param wins over the stored value, field by
 * field; an invalid or missing URL param is ignored and the stored value
 * (or empty) stands, so a bad link degrades to the existing guard instead
 * of crashing or blanking the page.
 *
 * Encoding is URL-readable: goal, priority, travelMode, location, and
 * distance are plain values; items is a comma-separated list of item-type
 * slugs (items=clothing,tools). The slugs are the short form of the item
 * types the items step offers; every select value round-trips exactly.
 */

import {
  createRepairItem,
  getJourneyState,
  updateJourneyState,
  type DecisionGoal,
  type DecisionPriority,
  type ItemCondition,
  type ItemIntent,
  type JourneyState,
  type RepairItem,
  type RepairMode,
  type TravelMode,
} from './journeyState';

export const DECISION_GOALS: DecisionGoal[] = ['repair', 'reuse', 'circular', 'recycle'];
export const DECISION_PRIORITIES: DecisionPriority[] = ['money', 'time'];
export const DECISION_TRAVEL_MODES: TravelMode[] = ['walk', 'transit', 'bike', 'drive'];
/** The repair-mode values the repair fields offer (#86, S2.3). */
export const REPAIR_MODES: RepairMode[] = ['event', 'shop'];
/** The condition values the service-type fields offer (#85, S2.2). */
export const ITEM_CONDITIONS: ItemCondition[] = ['working', 'broken'];
/** The intent values the service-type fields offer (#85, S2.2). */
export const ITEM_INTENTS: ItemIntent[] = ['keep', 'pass-on'];
/** The willing-distance choices the travel step offers, in miles. */
export const WILLING_DISTANCES = [1, 3, 5, 10, 20];

/**
 * Item-type slug -> the item type the items step offers. `electronics`
 * maps to "Computer or phone" (the general electronics choice);
 * "Television" keeps its own slug so a shared link can name it exactly.
 */
export const ITEM_TYPE_SLUGS: Record<string, string> = {
  clothing: 'Clothing or textiles',
  tools: 'Tool',
  electronics: 'Computer or phone',
  television: 'Television',
  shoes: 'Shoes',
  other: 'Other item',
};

const TYPE_TO_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(ITEM_TYPE_SLUGS).map(([slug, type]) => [type, slug]),
);

/** Raw decide search params as carried by the router. */
export interface DecisionSearchParams {
  goal?: string;
  /** #85 / S2.2: the item's condition (`condition=working|broken`). */
  condition?: string;
  /** #85 / S2.2: what the user wants to do with it (`intent=keep|pass-on`). */
  intent?: string;
  /** #86 / S2.3: how the user wants the repair done (`repairMode=event|shop`). */
  repairMode?: string;
  items?: string;
  priority?: string;
  travelMode?: string;
  location?: string;
  /** The router coerces numeric-looking values to numbers, so distance
   * arrives as a number for `distance=5` (see the S1.2 lesson in
   * searchParams.ts) — accept both forms. */
  distance?: string | number;
}

/** Coerce the router's raw search object into DecisionSearchParams. */
export function parseDecisionSearchParams(raw: Record<string, unknown>): DecisionSearchParams {
  const asString = (value: unknown): string | undefined =>
    typeof value === 'string' ? value : undefined;
  const distanceRaw = raw.distance;
  const distance =
    typeof distanceRaw === 'string' || typeof distanceRaw === 'number' ? distanceRaw : undefined;
  return {
    goal: asString(raw.goal),
    condition: asString(raw.condition),
    intent: asString(raw.intent),
    repairMode: asString(raw.repairMode),
    items: asString(raw.items),
    priority: asString(raw.priority),
    travelMode: asString(raw.travelMode),
    location: asString(raw.location),
    distance,
  };
}

function isDecisionGoal(value: string): value is DecisionGoal {
  return (DECISION_GOALS as string[]).includes(value);
}

function isItemCondition(value: string): value is ItemCondition {
  return (ITEM_CONDITIONS as string[]).includes(value);
}

function isItemIntent(value: string): value is ItemIntent {
  return (ITEM_INTENTS as string[]).includes(value);
}

function isRepairMode(value: string): value is RepairMode {
  return (REPAIR_MODES as string[]).includes(value);
}

function isDecisionPriority(value: string): value is DecisionPriority {
  return (DECISION_PRIORITIES as string[]).includes(value);
}

function isTravelMode(value: string): value is TravelMode {
  return (DECISION_TRAVEL_MODES as string[]).includes(value);
}

/**
 * Read the valid fields out of decide search params. A field that is
 * missing or invalid is left out of the patch — the caller keeps the
 * stored value for it, and the guard sends the user to the earliest
 * incomplete step. An items list with no known slug yields no items
 * patch at all, so a bad list cannot wipe a stored one.
 */
export function journeyFromSearchParams(search: DecisionSearchParams): Partial<JourneyState> {
  const patch: Partial<JourneyState> = {};

  if (search.goal !== undefined && isDecisionGoal(search.goal)) {
    patch.goal = search.goal;
  }

  if (search.condition !== undefined && isItemCondition(search.condition)) {
    patch.condition = search.condition;
  }

  if (search.intent !== undefined && isItemIntent(search.intent)) {
    patch.intent = search.intent;
  }

  if (search.repairMode !== undefined && isRepairMode(search.repairMode)) {
    patch.repairMode = search.repairMode;
  }

  if (search.items !== undefined) {
    const items: RepairItem[] = search.items
      .split(',')
      .map((slug) => slug.trim().toLowerCase())
      .filter((slug) => slug.length > 0)
      .map((slug) => ITEM_TYPE_SLUGS[slug])
      .filter((type): type is string => Boolean(type))
      .map((type) => ({ ...createRepairItem(), type }));
    if (items.length > 0) patch.items = items;
  }

  if (search.priority !== undefined && isDecisionPriority(search.priority)) {
    patch.priority = search.priority;
  }

  if (search.travelMode !== undefined && isTravelMode(search.travelMode)) {
    patch.travelMode = search.travelMode;
  }

  if (typeof search.location === 'string' && search.location.trim().length > 0) {
    patch.locationInput = search.location.slice(0, 100);
  }

  if (search.distance !== undefined) {
    const distance = Number(search.distance);
    if (Number.isInteger(distance) && WILLING_DISTANCES.includes(distance)) {
      patch.willingDistance = distance;
    }
  }

  return patch;
}

/**
 * Build the decide search params for a journey state, leaving out every
 * field that is empty. Item types with no slug are skipped, so the URL
 * never carries a value the parser cannot read back.
 */
export function searchParamsFromJourney(state: JourneyState): DecisionSearchParams {
  const params: DecisionSearchParams = {};
  if (state.goal) params.goal = state.goal;
  if (state.condition) params.condition = state.condition;
  if (state.intent) params.intent = state.intent;
  if (state.repairMode) params.repairMode = state.repairMode;
  if (state.items.length > 0) {
    const slugs = state.items
      .map((item) => TYPE_TO_SLUG[item.type])
      .filter((slug): slug is string => Boolean(slug));
    if (slugs.length > 0) params.items = slugs.join(',');
  }
  if (state.priority) params.priority = state.priority;
  if (state.travelMode) params.travelMode = state.travelMode;
  if (state.locationInput.trim().length > 0) params.location = state.locationInput.trim();
  if (state.willingDistance !== undefined) params.distance = state.willingDistance;
  return params;
}

/**
 * Merge the valid URL fields into the stored journey (URL wins, field by
 * field). Runs in each decide route's beforeLoad, so the page renders
 * from the merged state. Writes only when something actually changes.
 */
export function hydrateJourneyFromSearch(search: DecisionSearchParams): void {
  const patch = journeyFromSearchParams(search);
  if (Object.keys(patch).length === 0) return;
  const current = getJourneyState();
  const merged: JourneyState = { ...current, ...patch };
  if (JSON.stringify(merged) !== JSON.stringify(current)) {
    updateJourneyState(patch);
  }
}
