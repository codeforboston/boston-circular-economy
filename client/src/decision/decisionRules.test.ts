import { describe, expect, it } from 'vitest';
import type { Location } from '../lib/types';
import {
  createRepairItem,
  firstIncompleteRoute,
  goalPresentation,
  goalRecommendation,
  isValidLocationInput,
  itemCategory,
  serviceTypeSuggestion,
  type JourneyState,
} from './journeyState';
import { adaptRepairOptions, adaptSearchOptions, acceptanceNoteForCategories, chosenCategories, countOptionsByActivity, recycleCoverageRows, reuseActivitySentence } from './optionAdapter';
import { resultQueriesForGoal, REUSE_ACTIVITY_NAMES } from './resultRequestPlan';

const completeJourney: JourneyState = {
  goal: 'repair',
  items: [{ id: 'tv', type: 'Television', brand: '', model: '' }],
  priority: 'money',
  travelMode: 'transit',
  locationInput: '02124',
  willingDistance: 5,
};

function location(overrides: Partial<Location> = {}): Location {
  return {
    id: 1,
    name: 'Neighborhood Repair',
    address: '1 Boston Street, Boston, MA',
    lat: 42.36,
    lng: -71.06,
    type: 'professional',
    activities: ['repair_paid'],
    services: [{ id: 1, location_id: 1, activity: 'repair_paid', item_category: 'electronics' }],
    ...overrides,
  };
}

describe('journey validation', () => {
  it('returns the earliest incomplete step', () => {
    expect(firstIncompleteRoute({ items: [], locationInput: '' })).toBe('/decision/goal');
    expect(firstIncompleteRoute({ ...completeJourney, items: [] })).toBe('/decision/items');
    expect(firstIncompleteRoute({ ...completeJourney, priority: undefined })).toBe(
      '/decision/preferences',
    );
    expect(firstIncompleteRoute({ ...completeJourney, willingDistance: undefined })).toBe(
      '/decision/travel',
    );
    expect(firstIncompleteRoute(completeJourney)).toBeNull();
  });

  it('accepts Boston ZIP codes and city names without requiring an address', () => {
    expect(isValidLocationInput('02124')).toBe(true);
    expect(isValidLocationInput('Dorchester')).toBe(true);
    expect(isValidLocationInput('123')).toBe(false);
    expect(isValidLocationInput('1 Main Street')).toBe(false);
  });

  it('maps common repair items to maintained service categories', () => {
    expect(itemCategory('Television')).toBe('electronics');
    expect(itemCategory('Power tool')).toBe('tools');
    expect(itemCategory('Winter coat')).toBe('clothing');
    expect(itemCategory('Unlisted object')).toBeNull();
  });

  it('creates removable item rows with empty optional fields', () => {
    const item = createRepairItem('Television');
    expect(item.type).toBe('Television');
    expect(item.brand).toBe('');
    expect(item.model).toBe('');
    expect(item.id).toBeTruthy();
  });

  it('derives different recommendation and result content for every goal', () => {
    const goals = ['repair', 'reuse', 'circular', 'recycle'] as const;
    const titles = goals.map((goal) => goalRecommendation(goal).title);
    const resultTitles = goals.map((goal) => goalPresentation(goal).resultTitle);

    expect(new Set(titles).size).toBe(goals.length);
    expect(new Set(resultTitles).size).toBe(goals.length);
    expect(goalRecommendation('recycle').nextStep).toContain('recycling listings');
    expect(goalRecommendation('reuse').nextStep).toContain('reuse and donation');
  });

  it('maps the four condition/intent pairs to the routing-note outcomes', () => {
    expect(serviceTypeSuggestion({ condition: 'working', intent: 'keep' })).toBe('maintain-tips');
    expect(serviceTypeSuggestion({ condition: 'working', intent: 'pass-on' })).toBe('reuse');
    expect(serviceTypeSuggestion({ condition: 'broken', intent: 'keep' })).toBe('repair');
    expect(serviceTypeSuggestion({ condition: 'broken', intent: 'pass-on' })).toBe('recycle');
    expect(serviceTypeSuggestion({ condition: 'broken' })).toBeUndefined();
    expect(serviceTypeSuggestion({})).toBeUndefined();
  });

  it('builds bounded, goal-specific result requests', () => {
    const plans = {
      repair: resultQueriesForGoal('repair'),
      reuse: resultQueriesForGoal('reuse'),
      circular: resultQueriesForGoal('circular'),
      recycle: resultQueriesForGoal('recycle'),
    };

    expect(plans.repair.map((query) => query.activity)).toEqual(['repair_free', 'repair_paid']);
    // S5.1: reuse asks for the full eight-activity set, not donation
    // only — activities with no providers return nothing, and the
    // results page says so plainly.
    expect(plans.reuse.map((query) => query.activity)).toEqual(REUSE_ACTIVITY_NAMES);
    expect(REUSE_ACTIVITY_NAMES).toEqual([
      'donation_drop',
      'donation_pick',
      'resale_buy',
      'resale_sell',
      'borrowing',
      'renting',
      'lending',
      'refill',
    ]);
    expect(plans.circular.map((query) => query.activity)).toEqual([
      'donation_drop',
      'resale_sell',
      'lending',
      'renting',
    ]);
    expect(plans.recycle).toEqual([{ activity: 'recycle', limit: 100 }]);
    // S3.1: each single query is bounded by the API maximum (100); the
    // page caps the final list at 100 after ordering (results.tsx), so
    // the per-goal fetch budget is no longer the bound — repair asks
    // for 100 per activity because distance ordering makes a smaller
    // per-activity slice starve a category.
    expect(
      Object.values(plans).every((queries) =>
        queries.every((query) => query.limit >= 1 && query.limit <= 100),
      ),
    ).toBe(true);
    expect(plans.repair.map((query) => query.limit)).toEqual([100, 100]);
  });
});

describe('repair option adapter', () => {
  it('keeps paid repair explicit and never promotes unrelated services', () => {
    const options = adaptRepairOptions(
      [
        location(),
        location({
          id: 2,
          name: 'Donation Only',
          services: [
            { id: 2, location_id: 2, activity: 'donation_drop', item_category: 'electronics' },
          ],
        }),
      ],
      completeJourney,
    );

    expect(options).toHaveLength(1);
    expect(options[0]?.costGroup).toBe('paid');
    // S5.4: the card states acceptance for the chosen category, from
    // the provider's services — the old "contact to confirm" line is
    // replaced by the per-category note.
    expect(options[0]?.acceptedItems).toBe('Takes electronics');
    expect(options[0]?.distance).toContain('not available');
  });

  it('orders confirmed free options before paid options for a money priority', () => {
    const free = location({
      id: 3,
      name: 'Repair Café',
      services: [{ id: 3, location_id: 3, activity: 'repair_free', item_category: 'electronics' }],
    });
    const options = adaptRepairOptions([location(), free], completeJourney);

    expect(options.map((option) => option.costGroup)).toEqual(['free', 'paid']);
  });

  it('shows the straight-line distance when the server worked it out (S3.1)', () => {
    const options = adaptRepairOptions(
      [location({ distanceMiles: 3.8 }), location({ id: 2, name: 'Farther Repair', distanceMiles: 12.4 })],
      completeJourney,
    );

    expect(options.map((option) => option.distance)).toEqual(['3.8 miles away', '12.4 miles away']);
  });

  it('orders nearest first inside a cost group, within the willing distance first, without hiding farther providers (S3.1)', () => {
    const far = location({
      id: 2,
      name: 'Far Repair',
      distanceMiles: 12.4,
    });
    const near = location({
      id: 3,
      name: 'Near Repair',
      distanceMiles: 2.1,
    });
    const mid = location({
      id: 4,
      name: 'Mid Repair',
      distanceMiles: 4.6,
    });
    const options = adaptRepairOptions([far, mid, near], completeJourney);

    // Willing distance is 5 miles: the 2.1- and 4.6-mile providers come
    // first (nearest first), and the 12.4-mile provider still appears,
    // after them — ordering, not hiding.
    expect(options.map((option) => option.name)).toEqual([
      'Near Repair',
      'Mid Repair',
      'Far Repair',
    ]);
  });

  it('allows only http and https provider websites', () => {
    const unsafe = adaptRepairOptions(
      [location({ website: 'javascript:alert(document.domain)' })],
      completeJourney,
    );
    const safe = adaptRepairOptions(
      [location({ website: 'https://example.org/repair' })],
      completeJourney,
    );

    expect(unsafe[0]?.website).toBeUndefined();
    expect(safe[0]?.website).toBe('https://example.org/repair');
  });

  it('shows unknown source and verification fields honestly', () => {
    const options = adaptRepairOptions(
      [location({ source: undefined, last_verified: undefined })],
      completeJourney,
    );

    expect(options[0]?.source).toBe('Source not provided');
    expect(options[0]?.lastVerified).toBe('Verification date not available');
  });

  it('uses the full reuse set for a reuse goal, and never repair services (S5.1)', () => {
    const donation = location({
      id: 4,
      name: 'Donation Center',
      services: [
        { id: 4, location_id: 4, activity: 'donation_drop', item_category: 'electronics' },
      ],
    });
    const resale = location({
      id: 5,
      name: 'Thrift Shop',
      services: [
        { id: 5, location_id: 5, activity: 'resale_buy', item_category: 'electronics' },
      ],
    });
    const journey = { ...completeJourney, goal: 'reuse' as const };
    const options = adaptRepairOptions([location(), donation, resale], journey);

    expect(options).toHaveLength(2);
    expect(options.map((option) => option.name).sort()).toEqual([
      'Donation Center',
      'Thrift Shop',
    ]);
    expect(options.every((option) => option.optionType === 'Reuse provider')).toBe(true);
    // S4.7: a donation costs the user nothing, so the reuse group is
    // free — the old 'unknown' came from a cost rule that only knew
    // the repair activity names.
    expect(options.find((option) => option.name === 'Donation Center')?.costGroup).toBe('free');
  });

  it('adapts every service activity in the reuse request plan (S5.1)', () => {
    const activities = resultQueriesForGoal('reuse').map((query) => query.activity);
    const locations = activities.map((activity, index) =>
      location({
        id: index + 30,
        name: `Reuse ${index}`,
        services: [
          {
            id: index + 30,
            location_id: index + 30,
            activity,
            item_category: 'electronics',
          },
        ],
      }),
    );
    const options = adaptRepairOptions(locations, {
      ...completeJourney,
      goal: 'reuse',
    });

    expect(options).toHaveLength(activities.length);
    expect(options.every((option) => option.optionType === 'Reuse provider')).toBe(true);
    expect(options.flatMap((option) => option.activities).sort()).toEqual([...activities].sort());
  });

  it('says what each reuse place does, in plain words (S5.1)', () => {
    expect(reuseActivitySentence(['donation_drop', 'resale_buy'])).toBe(
      'Takes donations dropped off; sells used items',
    );
    expect(reuseActivitySentence(['renting'])).toBe('Rents items out');
    expect(reuseActivitySentence(['repair_paid'])).toBeUndefined();
    expect(reuseActivitySentence([])).toBeUndefined();
  });

  it('counts providers per reuse activity, with zero for empty ways (S5.1)', () => {
    const options = adaptRepairOptions(
      [
        location({
          id: 40,
          name: 'Thrift And Donation',
          services: [
            { id: 40, location_id: 40, activity: 'donation_drop', item_category: 'electronics' },
            { id: 41, location_id: 40, activity: 'resale_buy', item_category: 'electronics' },
          ],
        }),
      ],
      { ...completeJourney, goal: 'reuse' },
    );
    const counts = countOptionsByActivity(options);

    expect(counts.get('donation_drop')).toBe(1);
    expect(counts.get('resale_buy')).toBe(1);
    expect(counts.get('resale_sell')).toBe(0);
    expect(counts.get('borrowing')).toBe(0);
    expect(counts.get('lending')).toBe(0);
    expect(counts.get('refill')).toBe(0);
  });

  it('finds no reuse providers for shoes, which the data holds none for (S5.1)', () => {
    const journey: JourneyState = {
      ...completeJourney,
      goal: 'reuse',
      items: [{ id: 'shoes', type: 'Shoes', brand: '', model: '' }],
    };
    const options = adaptRepairOptions(
      [
        location({
          id: 50,
          name: 'Clothing Donation',
          services: [
            { id: 50, location_id: 50, activity: 'donation_drop', item_category: 'clothing' },
          ],
        }),
        location({
          id: 51,
          name: 'Tool Resale',
          services: [
            { id: 51, location_id: 51, activity: 'resale_buy', item_category: 'tools' },
          ],
        }),
      ],
      journey,
    );

    expect(options).toEqual([]);
  });

  it('groups a provider with both free and paid relevant services as cost to confirm (S4.7)', () => {
    const mixed = location({
      id: 5,
      name: 'Thrift And Repair',
      services: [
        { id: 5, location_id: 5, activity: 'donation_drop', item_category: 'electronics' },
        { id: 6, location_id: 5, activity: 'resale_buy', item_category: 'electronics' },
      ],
    });
    const journey = { ...completeJourney, goal: 'circular' as const };
    const options = adaptRepairOptions([mixed], journey);

    expect(options).toHaveLength(1);
    expect(options[0]?.costGroup).toBe('unknown');
  });

  it('reads cost_tier from the service when the activity carries no cost (S4.7)', () => {
    const lent = location({
      id: 6,
      name: 'Lending Library',
      services: [
        {
          id: 7,
          location_id: 6,
          activity: 'lending',
          item_category: 'electronics',
          cost_tier: 'free',
        },
      ],
    });
    const untiered = location({
      id: 7,
      name: 'Untiered Lending',
      services: [
        { id: 8, location_id: 7, activity: 'lending', item_category: 'electronics' },
      ],
    });
    const journey = { ...completeJourney, goal: 'circular' as const };
    const options = adaptRepairOptions([lent, untiered], journey);

    expect(options.find((option) => option.name === 'Lending Library')?.costGroup).toBe('free');
    expect(options.find((option) => option.name === 'Untiered Lending')?.costGroup).toBe(
      'unknown',
    );
  });

  it('adapts every service activity in the circular request plan', () => {
    const activities = resultQueriesForGoal('circular').map((query) => query.activity);
    const locations = activities.map((activity, index) =>
      location({
        id: index + 10,
        name: `Circular ${index}`,
        services: [
          {
            id: index + 10,
            location_id: index + 10,
            activity,
            item_category: 'electronics',
          },
        ],
      }),
    );
    const options = adaptRepairOptions(locations, {
      ...completeJourney,
      goal: 'circular',
    });

    expect(options).toHaveLength(activities.length);
    expect(options.every((option) => option.optionType === 'Circular option')).toBe(true);
    expect(options.flatMap((option) => option.activities).sort()).toEqual([...activities].sort());
  });

  it('does not turn repair or donation listings into recycling matches', () => {
    const donation = location({
      id: 20,
      services: [
        { id: 20, location_id: 20, activity: 'donation_drop', item_category: 'electronics' },
      ],
    });
    const options = adaptRepairOptions([location(), donation], {
      ...completeJourney,
      goal: 'recycle',
    });

    expect(options).toEqual([]);
  });

  it('adapts a canonical recycling service without falling back to repair', () => {
    const recycler = location({
      id: 21,
      name: 'Electronics Recycler',
      services: [{ id: 21, location_id: 21, activity: 'recycle', item_category: 'electronics' }],
    });
    const options = adaptRepairOptions([location(), recycler], {
      ...completeJourney,
      goal: 'recycle',
    });

    expect(options).toHaveLength(1);
    expect(options[0]?.name).toBe('Electronics Recycler');
    expect(options[0]?.optionType).toBe('Recycling option');
    expect(options[0]?.activities).toEqual(['recycle']);
  });
});

describe('recycle coverage (S5.2)', () => {
  const item = (type: string) => ({ id: type, type, brand: '', model: '' });

  it('lists one zero row per chosen category when the data has no recycling providers', () => {
    const rows = recycleCoverageRows(
      [item('Clothing or textiles'), item('Tool'), item('Clothing or textiles')],
      [],
    );

    expect(rows).toEqual([
      { label: 'Clothing or textiles', count: 0 },
      { label: 'Tools', count: 0 },
    ]);
  });

  it('counts an uncategorised item against every recycling provider shown', () => {
    const rows = recycleCoverageRows([item('Other item')], []);

    expect(rows).toEqual([{ label: 'Other item', count: 0 }]);
  });

  it('counts only recycling providers, per category, never donation or repair', () => {
    const recycler = location({
      id: 21,
      name: 'Electronics Recycler',
      services: [{ id: 21, location_id: 21, activity: 'recycle', item_category: 'electronics' }],
    });
    const donor = location({
      id: 22,
      name: 'Clothing Donor',
      services: [{ id: 22, location_id: 22, activity: 'donation_drop', item_category: 'clothing' }],
    });
    const options = adaptRepairOptions([recycler, donor], {
      ...completeJourney,
      goal: 'recycle',
    });
    const rows = recycleCoverageRows(
      [item('Television'), item('Clothing or textiles')],
      options,
    );

    expect(rows).toEqual([
      { label: 'Electronics', count: 1 },
      { label: 'Clothing or textiles', count: 0 },
    ]);
  });
});

describe('acceptance notes (S5.4)', () => {
  const item = (type: string) => ({ id: type, type, brand: '', model: '' });

  it('confirms a category the provider lists, in plain words', () => {
    expect(acceptanceNoteForCategories(['electronics'], ['electronics'])).toBe(
      'Takes electronics',
    );
    expect(acceptanceNoteForCategories(['clothing'], ['clothing', 'tools'])).toBe(
      'Takes clothing or textiles',
    );
  });

  it('says "not confirmed — call first" for a chosen category the provider does not list', () => {
    expect(
      acceptanceNoteForCategories(['clothing', 'electronics'], ['clothing']),
    ).toBe('Takes clothing or textiles; Electronics: not confirmed — call first');
  });

  it('says acceptance is not confirmed when no category was chosen', () => {
    const note = acceptanceNoteForCategories([], ['clothing', 'electronics']);
    expect(note).toContain('not confirmed — call first');
    expect(note).not.toContain('Takes');
  });

  it('dedupes two item types that map to one category', () => {
    expect(
      chosenCategories([item('Television'), item('Computer or phone'), item('Tool')]),
    ).toEqual(['electronics', 'tools']);
    expect(chosenCategories([item('Other item')])).toEqual([]);
  });

  it('carries the per-category note on a card that serves only one of two chosen categories', () => {
    const clothingOnly = location({
      id: 31,
      name: 'Clothing Repair',
      services: [{ id: 31, location_id: 31, activity: 'repair_paid', item_category: 'clothing' }],
    });
    const electronicsOnly = location({
      id: 32,
      name: 'Electronics Repair',
      services: [
        { id: 32, location_id: 32, activity: 'repair_paid', item_category: 'electronics' },
      ],
    });
    const options = adaptRepairOptions([clothingOnly, electronicsOnly], {
      ...completeJourney,
      items: [item('Clothing or textiles'), item('Television')],
    });

    expect(options).toHaveLength(2);
    const clothingCard = options.find((option) => option.name === 'Clothing Repair');
    const electronicsCard = options.find((option) => option.name === 'Electronics Repair');
    expect(clothingCard?.acceptedItems).toBe(
      'Takes clothing or textiles; Electronics: not confirmed — call first',
    );
    expect(electronicsCard?.acceptedItems).toBe(
      'Clothing or textiles: not confirmed — call first; Takes electronics',
    );
  });

  it('marks every card unconfirmed for an "Other item" journey', () => {
    const options = adaptRepairOptions([location()], {
      ...completeJourney,
      items: [item('Other item')],
    });

    expect(options).toHaveLength(1);
    expect(options[0]?.acceptedItems).toContain('not confirmed — call first');
    expect(options[0]?.acceptedItems).not.toContain('Takes');
  });

  it('states acceptance on a recycling card from the recycle service, never from repair', () => {
    const recycler = location({
      id: 41,
      name: 'Electronics Recycler',
      services: [{ id: 41, location_id: 41, activity: 'recycle', item_category: 'electronics' }],
    });
    const options = adaptRepairOptions([recycler], {
      ...completeJourney,
      goal: 'recycle',
      items: [item('Television'), item('Clothing or textiles')],
    });

    expect(options).toHaveLength(1);
    expect(options[0]?.acceptedItems).toBe(
      'Takes electronics; Clothing or textiles: not confirmed — call first',
    );
  });

  it('confirms the category on a /search card, and says not confirmed with no category', () => {
    const withCategory = adaptSearchOptions([location()], 'repair', 'electronics');
    expect(withCategory).toHaveLength(1);
    expect(withCategory[0]?.acceptedItems).toBe('Takes electronics');

    const withoutCategory = adaptSearchOptions([location()], 'repair', undefined);
    expect(withoutCategory).toHaveLength(1);
    expect(withoutCategory[0]?.acceptedItems).toContain('not confirmed — call first');
  });
});
