import { describe, expect, it } from 'vitest';
import type { Location } from '../lib/types';
import type { JourneyState } from './journeyState';
import { adaptRepairOptions } from './optionAdapter';


const repairJourney: JourneyState = {
  goal: 'repair',
  items: [{ id: 'tv', type: 'Television', brand: '', model: '' }],
  priority: 'money',
  travelMode: 'transit',
  locationInput: '02122',
  willingDistance: 5,
};


function repairLocation(overrides: Partial<Location> = {}): Location {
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


describe('provider result identity', () => {
  it('renders one card for a repeated provider-location-action and keeps another address', () => {
    const repeatedProvider = repairLocation({
      id: 2,
      name: '  NEIGHBORHOOD REPAIR ',
      address: '1 Boston Street,  Boston, MA',
      services: [
        { id: 2, location_id: 2, activity: 'repair_paid', item_category: 'electronics' },
      ],
    });
    const distinctLocation = repairLocation({
      id: 3,
      address: '2 Boston Street, Boston, MA',
      services: [
        { id: 3, location_id: 3, activity: 'repair_paid', item_category: 'electronics' },
      ],
    });


    const options = adaptRepairOptions(
      [repairLocation(), repeatedProvider, distinctLocation],
      repairJourney,
    );


    expect(options).toHaveLength(2);
    expect(options.map((option) => option.id)).toEqual(['location-2', 'location-3']);
  });
});
