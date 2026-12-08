import { describe, expect, it } from 'vitest';
import { looksLikeEmail, parseFeedbackSearchParams } from './feedback';

describe('parseFeedbackSearchParams', () => {
  it('keeps kind, listing id, and page', () => {
    expect(parseFeedbackSearchParams({ kind: 'provider', location: 24, page: '/explore' })).toEqual({
      kind: 'provider',
      location: 24,
      page: '/explore',
    });
    expect(parseFeedbackSearchParams({ kind: 'tool', page: '/faq' })).toEqual({
      kind: 'tool',
      location: undefined,
      page: '/faq',
    });
  });

  it('drops an unknown kind and a blank page', () => {
    expect(parseFeedbackSearchParams({ kind: 'other', location: '24', page: '  ' })).toEqual({
      kind: undefined,
      location: '24',
      page: undefined,
    });
  });

  it('drops non-id location values', () => {
    expect(parseFeedbackSearchParams({ kind: 'provider', location: true })).toEqual({
      kind: 'provider',
      location: undefined,
      page: undefined,
    });
  });
});

describe('looksLikeEmail', () => {
  it('accepts a plain address and rejects a bare name', () => {
    expect(looksLikeEmail('denise@example.org')).toBe(true);
    expect(looksLikeEmail('denise')).toBe(false);
    expect(looksLikeEmail('denise@')).toBe(false);
    expect(looksLikeEmail('@example.org')).toBe(false);
  });
});
