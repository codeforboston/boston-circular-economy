import { describe, expect, it } from 'vitest';
import {
  journeyFromSearchParams,
  parseDecisionSearchParams,
  searchParamsFromJourney,
  type DecisionSearchParams,
} from './journeySearchParams';
import type { JourneyState } from './journeyState';

const completeJourney: JourneyState = {
  goal: 'repair',
  condition: 'broken',
  intent: 'keep',
  repairMode: 'shop',
  items: [{ id: 'a', type: 'Clothing or textiles', brand: '', model: '' }],
  priority: 'money',
  travelMode: 'transit',
  locationInput: '02124',
  willingDistance: 5,
};

describe('parseDecisionSearchParams', () => {
  it('keeps string values and accepts a numeric distance', () => {
    expect(
      parseDecisionSearchParams({
        goal: 'repair',
        condition: 'broken',
        intent: 'keep',
        repairMode: 'shop',
        items: 'clothing,tools',
        priority: 'money',
        travelMode: 'walk',
        location: '02131',
        distance: 5,
      }),
    ).toEqual({
      goal: 'repair',
      condition: 'broken',
      intent: 'keep',
      repairMode: 'shop',
      items: 'clothing,tools',
      priority: 'money',
      travelMode: 'walk',
      location: '02131',
      distance: 5,
    });
  });

  it('drops values of the wrong type', () => {
    expect(parseDecisionSearchParams({ goal: 42, condition: 7, intent: true, repairMode: 9, distance: true })).toEqual({
      goal: undefined,
      condition: undefined,
      intent: undefined,
      repairMode: undefined,
      items: undefined,
      priority: undefined,
      travelMode: undefined,
      location: undefined,
      distance: undefined,
    });
  });
});

describe('journeyFromSearchParams', () => {
  it('reads every valid field, including a numeric distance', () => {
    const patch = journeyFromSearchParams({
      goal: 'repair',
      condition: 'broken',
      intent: 'keep',
      repairMode: 'shop',
      items: 'clothing,tools',
      priority: 'money',
      travelMode: 'walk',
      location: '02131',
      distance: 5,
    });
    expect(patch.goal).toBe('repair');
    expect(patch.condition).toBe('broken');
    expect(patch.intent).toBe('keep');
    expect(patch.repairMode).toBe('shop');
    expect(patch.items?.map((item) => item.type)).toEqual(['Clothing or textiles', 'Tool']);
    expect(patch.priority).toBe('money');
    expect(patch.travelMode).toBe('walk');
    expect(patch.locationInput).toBe('02131');
    expect(patch.willingDistance).toBe(5);
  });

  it('rejects an invalid repair mode and keeps the rest', () => {
    const patch = journeyFromSearchParams({ repairMode: 'teleport', items: 'clothing' });
    expect(patch.repairMode).toBeUndefined();
    expect(patch.items?.map((item) => item.type)).toEqual(['Clothing or textiles']);
  });

  it('rejects an invalid condition and intent and keeps the rest', () => {
    const patch = journeyFromSearchParams({
      condition: 'shiny',
      intent: 'hoard',
      items: 'clothing',
    });
    expect(patch.condition).toBeUndefined();
    expect(patch.intent).toBeUndefined();
    expect(patch.items?.map((item) => item.type)).toEqual(['Clothing or textiles']);
  });

  it('reads a string distance', () => {
    expect(journeyFromSearchParams({ distance: '10' }).willingDistance).toBe(10);
  });

  it('ignores an invalid goal and keeps the rest', () => {
    const patch = journeyFromSearchParams({ goal: 'banana', items: 'clothing' });
    expect(patch.goal).toBeUndefined();
    expect(patch.items?.map((item) => item.type)).toEqual(['Clothing or textiles']);
  });

  it('drops unknown item slugs and yields no items patch when none are known', () => {
    expect(journeyFromSearchParams({ items: 'banana,clothing' }).items?.map((i) => i.type)).toEqual(
      ['Clothing or textiles'],
    );
    expect(journeyFromSearchParams({ items: 'banana' }).items).toBeUndefined();
  });

  it('rejects a distance outside the allowed set', () => {
    expect(journeyFromSearchParams({ distance: 7 }).willingDistance).toBeUndefined();
    expect(journeyFromSearchParams({ distance: 'banana' }).willingDistance).toBeUndefined();
  });

  it('rejects an invalid priority and travel mode', () => {
    const patch = journeyFromSearchParams({ priority: 'fast', travelMode: 'jetpack' });
    expect(patch.priority).toBeUndefined();
    expect(patch.travelMode).toBeUndefined();
  });
});

describe('searchParamsFromJourney', () => {
  it('round-trips a complete journey', () => {
    const params = searchParamsFromJourney(completeJourney);
    expect(params).toEqual({
      goal: 'repair',
      condition: 'broken',
      intent: 'keep',
      repairMode: 'shop',
      items: 'clothing',
      priority: 'money',
      travelMode: 'transit',
      location: '02124',
      distance: 5,
    });
    const back = journeyFromSearchParams(params);
    expect(back.goal).toBe('repair');
    expect(back.condition).toBe('broken');
    expect(back.intent).toBe('keep');
    expect(back.repairMode).toBe('shop');
    expect(back.items?.map((item) => item.type)).toEqual(['Clothing or textiles']);
    expect(back.priority).toBe('money');
    expect(back.travelMode).toBe('transit');
    expect(back.locationInput).toBe('02124');
    expect(back.willingDistance).toBe(5);
  });

  it('round-trips every item type the items step offers', () => {
    const types = [
      'Television',
      'Computer or phone',
      'Clothing or textiles',
      'Tool',
      'Shoes',
      'Other item',
    ];
    for (const type of types) {
      const params = searchParamsFromJourney({
        items: [{ id: 'x', type, brand: '', model: '' }],
        locationInput: '',
      });
      expect(params.items).toBeDefined();
      expect(journeyFromSearchParams(params).items?.[0].type).toBe(type);
    }
  });

  it('omits empty fields', () => {
    expect(searchParamsFromJourney({ items: [], locationInput: '' })).toEqual({});
  });

  it('keeps distance as a number so the URL stays clean', () => {
    const params: DecisionSearchParams = searchParamsFromJourney(completeJourney);
    expect(typeof params.distance).toBe('number');
  });
});
