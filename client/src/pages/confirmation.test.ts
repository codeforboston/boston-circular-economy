import { describe, expect, it } from 'vitest';
import { checkConfirmationParams, parseConfirmationSearchParams } from './confirmation';

describe('parseConfirmationSearchParams', () => {
  it('keeps numeric ids as numbers and string ids as strings', () => {
    expect(parseConfirmationSearchParams({ registration: 3, location: 24 })).toEqual({
      registration: 3,
      location: 24,
    });
    expect(parseConfirmationSearchParams({ registration: '3', location: '24' })).toEqual({
      registration: '3',
      location: '24',
    });
  });

  it('drops non-id values', () => {
    expect(parseConfirmationSearchParams({ registration: true, location: null })).toEqual({
      registration: undefined,
      location: undefined,
    });
  });
});

describe('checkConfirmationParams', () => {
  it('accepts numeric ids', () => {
    expect(checkConfirmationParams({ registration: 3, location: 24 })).toEqual({
      valid: true,
      params: { registrationId: 3, locationId: 24 },
    });
  });

  it('accepts numeric strings', () => {
    expect(checkConfirmationParams({ registration: '3', location: '24' })).toEqual({
      valid: true,
      params: { registrationId: 3, locationId: 24 },
    });
  });

  it('reports a problem for a missing registration id', () => {
    const check = checkConfirmationParams({ location: 24 });
    expect(check.valid).toBe(false);
    if (!check.valid) {
      expect(check.problems).toContain('Registration is missing or not a valid number.');
    }
  });

  it('reports a problem for a non-numeric or non-positive id', () => {
    expect(checkConfirmationParams({ registration: 'abc', location: 24 }).valid).toBe(false);
    expect(checkConfirmationParams({ registration: 0, location: 24 }).valid).toBe(false);
    expect(checkConfirmationParams({ registration: 3, location: -1 }).valid).toBe(false);
  });
});
