import { useSyncExternalStore } from 'react';

export type DecisionGoal = 'repair' | 'reuse' | 'circular' | 'recycle';
export type DecisionPriority = 'money' | 'time';
export type TravelMode = 'walk' | 'transit' | 'bike' | 'drive';
/**
 * The two service-type fields (#85, S2.2) — the condition and intent
 * radios from the Figma decision-tool page. Values are provisional:
 * #85 and the Figma inventory name the fields ("condition and intent
 * radios") but not the exact option wording, and the Figma file itself
 * is not readable from here, so the labels below are the closest plain
 * wording. The pair maps to the Figma routing note's four outcomes —
 * see `serviceTypeSuggestion`.
 */
export type ItemCondition = 'working' | 'broken';
export type ItemIntent = 'keep' | 'pass-on';
/**
 * The repair-mode field (#86, S2.3) — "How do you want to repair it?"
 * on `/decide/repair`. Values are provisional: #86 and the Figma
 * inventory name the field ("repair mode" on the Decision tool -
 * Location frame and the Repair frame) but not the exact option
 * wording, and the Figma file itself is not readable from here, so
 * the two options below are named from the provider kinds the app
 * actually lists — a free repair event (Fixit Clinic, the results
 * page's FREE group) and a paid repair shop (the PAID group; the
 * Figma provider pages are a Fixit Clinic event page and standalone
 * shop pages). A do-it-yourself option would need guidance content
 * that does not exist anywhere in the app, so it is not offered.
 * The answer is captured, persisted in the URL, and carried forward,
 * but it does not change routing or results yet — see the S2.3 entry.
 */
export type RepairMode = 'event' | 'shop';

export interface GoalPresentation {
  resultTitle: string;
  optionNoun: string;
  noMatchTitle: string;
}

export interface GoalRecommendation {
  title: string;
  intro: string;
  nextStep: string;
}

export interface RepairItem {
  id: string;
  type: string;
  brand: string;
  model: string;
}

export interface JourneyState {
  goal?: DecisionGoal;
  /** #85 / S2.2: the item's condition, asked on `/decide/service-type`. */
  condition?: ItemCondition;
  /** #85 / S2.2: what the user wants to do with the item, same page. */
  intent?: ItemIntent;
  /** #86 / S2.3: how the user wants the repair done, asked on `/decide/repair`. */
  repairMode?: RepairMode;
  items: RepairItem[];
  priority?: DecisionPriority;
  travelMode?: TravelMode;
  locationInput: string;
  willingDistance?: number;
}

const STORAGE_KEY = 'boston-repair-journey';
const JOURNEY_EVENT = 'boston-repair-journey-change';

const EMPTY_STATE: JourneyState = {
  items: [],
  locationInput: '',
};

function isRepairItem(value: unknown): value is RepairItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<RepairItem>;
  return (
    typeof item.id === 'string' &&
    typeof item.type === 'string' &&
    typeof item.brand === 'string' &&
    typeof item.model === 'string'
  );
}

function sanitizeState(value: unknown): JourneyState {
  if (!value || typeof value !== 'object') return EMPTY_STATE;
  const candidate = value as Partial<JourneyState>;
  const validGoals: DecisionGoal[] = ['repair', 'reuse', 'circular', 'recycle'];
  const validPriorities: DecisionPriority[] = ['money', 'time'];
  const validTravelModes: TravelMode[] = ['walk', 'transit', 'bike', 'drive'];
  const validConditions: ItemCondition[] = ['working', 'broken'];
  const validIntents: ItemIntent[] = ['keep', 'pass-on'];
  const validRepairModes: RepairMode[] = ['event', 'shop'];

  return {
    goal: validGoals.includes(candidate.goal as DecisionGoal) ? candidate.goal : undefined,
    condition: validConditions.includes(candidate.condition as ItemCondition)
      ? candidate.condition
      : undefined,
    intent: validIntents.includes(candidate.intent as ItemIntent) ? candidate.intent : undefined,
    repairMode: validRepairModes.includes(candidate.repairMode as RepairMode)
      ? candidate.repairMode
      : undefined,
    items: Array.isArray(candidate.items) ? candidate.items.filter(isRepairItem) : [],
    priority: validPriorities.includes(candidate.priority as DecisionPriority)
      ? candidate.priority
      : undefined,
    travelMode: validTravelModes.includes(candidate.travelMode as TravelMode)
      ? candidate.travelMode
      : undefined,
    locationInput:
      typeof candidate.locationInput === 'string' ? candidate.locationInput.slice(0, 100) : '',
    willingDistance:
      typeof candidate.willingDistance === 'number' &&
      [1, 3, 5, 10, 20].includes(candidate.willingDistance)
        ? candidate.willingDistance
        : undefined,
  };
}

export function getJourneyState(): JourneyState {
  if (typeof window === 'undefined') return EMPTY_STATE;

  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    return saved ? sanitizeState(JSON.parse(saved)) : EMPTY_STATE;
  } catch {
    return EMPTY_STATE;
  }
}

export function updateJourneyState(patch: Partial<JourneyState>): JourneyState {
  const next = sanitizeState({ ...getJourneyState(), ...patch });
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(JOURNEY_EVENT));
  return next;
}

export function resetJourneyState(): void {
  window.sessionStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(JOURNEY_EVENT));
}

function subscribe(listener: () => void): () => void {
  window.addEventListener(JOURNEY_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(JOURNEY_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

let cachedSerialized = '';
let cachedState = EMPTY_STATE;

function getSnapshot(): JourneyState {
  const state = getJourneyState();
  const serialized = JSON.stringify(state);
  if (serialized !== cachedSerialized) {
    cachedSerialized = serialized;
    cachedState = state;
  }
  return cachedState;
}

export function useJourneyState(): JourneyState {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_STATE);
}

export function createRepairItem(type = ''): RepairItem {
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `item-${Date.now()}`;
  return { id, type, brand: '', model: '' };
}

export function firstIncompleteRoute(state: JourneyState): string | null {
  if (!state.goal) return '/decision/goal';
  if (state.items.length === 0 || state.items.some((item) => item.type.trim().length === 0)) {
    return '/decision/items';
  }
  if (!state.priority) return '/decision/preferences';
  if (!state.travelMode || !state.locationInput.trim() || !state.willingDistance) {
    return '/decision/travel';
  }
  return null;
}

export function isValidLocationInput(value: string): boolean {
  const normalized = value.trim();
  return /^02[12]\d{2}$/.test(normalized) || /^[a-zA-Z][a-zA-Z .'-]{1,49}$/.test(normalized);
}

export function itemCategory(type: string): string | null {
  const normalized = type.toLowerCase();
  if (/television|tv|computer|phone|electronic/.test(normalized)) return 'electronics';
  if (/coat|shirt|pants|dress|clothing|textile/.test(normalized)) return 'clothing';
  if (/tool|drill|saw/.test(normalized)) return 'tools';
  if (/shoe|boot/.test(normalized)) return 'shoes';
  return null;
}

/**
 * The Figma decision-tool routing note, as a pure function (#85, S2.2):
 * the condition × intent pair maps to four outcomes — a working item
 * the user keeps gets maintain-tips, a working item to pass on goes to
 * reuse, a broken item to keep goes to repair, a broken item to pass on
 * goes to recycle. Provisional: the inventory states the note maps "the
 * four answer pairs" to those four outcomes but does not give the exact
 * pair wording, so this 2×2 is the closest reading. Nothing routes on
 * the suggestion yet — the goal answered on `/decide` still carries the
 * service-type decision, and maintain-tips has no page and the
 * reuse/recycle alias destinations do not exist until S2.4/S5.x — so a
 * pair that contradicts the goal does not override it in this iteration;
 * a later story wires the routing once the destinations exist.
 */
export function serviceTypeSuggestion(
  state: Pick<JourneyState, 'condition' | 'intent'>,
): 'maintain-tips' | DecisionGoal | undefined {
  if (!state.condition || !state.intent) return undefined;
  if (state.condition === 'working' && state.intent === 'keep') return 'maintain-tips';
  if (state.condition === 'working' && state.intent === 'pass-on') return 'reuse';
  if (state.condition === 'broken' && state.intent === 'keep') return 'repair';
  return 'recycle';
}

export function goalPresentation(goal?: DecisionGoal): GoalPresentation {
  switch (goal) {
    case 'reuse':
      return {
        resultTitle: 'Your reuse options',
        optionNoun: 'reuse',
        noMatchTitle: 'No reuse match is available in the preview data',
      };
    case 'circular':
      return {
        resultTitle: 'Your circular options',
        optionNoun: 'circular',
        noMatchTitle: 'No circular match is available in the preview data',
      };
    case 'recycle':
      return {
        resultTitle: 'Your recycling options',
        optionNoun: 'recycling',
        noMatchTitle: 'No recycling match is available in the preview data',
      };
    default:
      return {
        resultTitle: 'Your repair options',
        optionNoun: 'repair',
        noMatchTitle: 'No repair match is available in the preview data',
      };
  }
}

export function goalRecommendation(goal?: DecisionGoal): GoalRecommendation {
  switch (goal) {
    case 'reuse':
      return {
        title: 'Help a working item find its next use',
        intro:
          'Reuse or donation can keep a useful product in circulation without requiring a new owner to buy one.',
        nextStep:
          'Compare reuse and donation providers, then contact one to confirm that they accept your item’s type and condition before making a trip.',
      };
    case 'circular':
      return {
        title: 'Keep the item useful through a circular option',
        intro: 'Reuse, resale, sharing, or rental may preserve the item’s useful value.',
        nextStep:
          'Compare the available circular options, then contact the provider to confirm your exact item and current availability.',
      };
    case 'recycle':
      return {
        title: 'Find a responsible end-of-life option',
        intro:
          'Recycling is appropriate when repair and reuse are not practical and an approved material pathway exists.',
        nextStep:
          'We will look for recycling listings for your item. If the preview data has no match, you will get clear recovery choices instead of an invented recommendation.',
      };
    default:
      return {
        title: 'Start by checking whether repair is practical',
        intro: 'Repair can keep the product in use and avoid an unnecessary replacement.',
        nextStep:
          'Compare repair providers, then contact one to confirm they work on your exact item, brand, and model. Do not travel until price, timing, and acceptance are clear.',
      };
  }
}
