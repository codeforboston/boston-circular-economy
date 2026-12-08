import { describe, expect, it } from 'vitest';
import type { Service } from './types';
import { costKindForServices, formatLastVerified, serviceText, tierForActivity } from './types';

function service(overrides: Partial<Service> = {}): Service {
  return {
    id: 1,
    location_id: 1,
    activity: 'repair_paid',
    item_category: 'electronics',
    ...overrides,
  };
}

describe('cost tier derivation (S4.7)', () => {
  it('derives paid and free from the activity names', () => {
    expect(tierForActivity('repair_paid')).toBe('paid');
    expect(tierForActivity('repair_free')).toBe('free');
    expect(tierForActivity('donation_drop')).toBe('free');
    expect(tierForActivity('donation_pick')).toBe('free');
    expect(tierForActivity('resale_buy')).toBe('paid');
    expect(tierForActivity('renting')).toBe('paid');
    expect(tierForActivity('lending')).toBeUndefined();
    expect(tierForActivity('recycle')).toBeUndefined();
  });

  it('reads cost_tier from the service before the activity', () => {
    expect(costKindForServices([service({ activity: 'lending', cost_tier: 'free' })])).toBe(
      'free',
    );
    expect(costKindForServices([service({ activity: 'lending', cost_tier: null })])).toBe(
      'unknown',
    );
  });

  it('calls a provider mixed when its services span free and paid', () => {
    expect(
      costKindForServices([
        service({ id: 1, activity: 'repair_paid' }),
        service({ id: 2, activity: 'donation_pick' }),
      ]),
    ).toBe('mixed');
  });

  it('calls a provider unknown when any service has no cost', () => {
    expect(
      costKindForServices([
        service({ id: 1, activity: 'repair_paid' }),
        service({ id: 2, activity: 'lending' }),
      ]),
    ).toBe('unknown');
    expect(costKindForServices([])).toBe('unknown');
    expect(costKindForServices(undefined)).toBe('unknown');
  });

  it('never calls a paid repair free: the S4.6 case reads paid, then both costs', () => {
    // The Computer Loft: paid repair and resale, free donation pick-up.
    const announcement = serviceText(
      ['repair_paid', 'resale_buy', 'donation_pick'],
      'mixed',
    );
    expect(announcement).toBe(
      'paid repair, buy second-hand, donation pick-up, some free, some paid',
    );
    expect(announcement).not.toContain('paid repair, free');
  });

  it('announces a free-only provider as free and a paid-only one as paid', () => {
    expect(serviceText(['donation_drop'], 'community')).toBe('donation drop-off, free');
    expect(serviceText(['repair_paid'], 'professional')).toBe('paid repair');
    expect(serviceText(['resale_buy'], 'professional')).toBe('buy second-hand, paid');
    expect(serviceText(['donation_drop'], 'unknown')).toBe('donation drop-off');
  });
});

describe('verification date display (S8.2)', () => {
  it('shows a dated listing as a plain calendar date, old dates included', () => {
    // Savers, the oldest date in the data: shown as it is, not hidden.
    expect(formatLastVerified('2020-10-14')).toBe('Last checked: October 14, 2020');
    expect(formatLastVerified('2025-12-15')).toBe('Last checked: December 15, 2025');
  });

  it('never shows a relative age', () => {
    expect(formatLastVerified('2020-10-14')).not.toMatch(/ago|years?/);
  });

  it('says the date is not recorded instead of hiding the line', () => {
    expect(formatLastVerified(null)).toBe('Last checked: not recorded');
    expect(formatLastVerified(undefined)).toBe('Last checked: not recorded');
    expect(formatLastVerified('')).toBe('Last checked: not recorded');
  });

  it('shows a value it cannot parse as stored, never drops it', () => {
    expect(formatLastVerified('not-a-date')).toBe('Last checked: not-a-date');
  });
});
