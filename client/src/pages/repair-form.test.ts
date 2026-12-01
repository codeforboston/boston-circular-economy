import { describe, expect, it } from 'vitest';
import {
  buildRepairNote,
  checkRepairFormParams,
  parseRepairFormSearchParams,
  splitRegistrationContact,
  splitRegistrationName,
} from './repair-form';

describe('parseRepairFormSearchParams', () => {
  it('keeps numeric ids as numbers and string ids as strings', () => {
    expect(parseRepairFormSearchParams({ registration: 3, location: 24 })).toEqual({
      registration: 3,
      location: 24,
    });
    expect(parseRepairFormSearchParams({ registration: '3', location: '24' })).toEqual({
      registration: '3',
      location: '24',
    });
  });

  it('drops non-id values', () => {
    expect(parseRepairFormSearchParams({ registration: true, location: null })).toEqual({
      registration: undefined,
      location: undefined,
    });
  });
});

describe('checkRepairFormParams', () => {
  it('accepts both ids', () => {
    expect(checkRepairFormParams({ registration: 3, location: 24 })).toEqual({
      valid: true,
      params: { registrationId: 3, locationId: 24 },
    });
  });

  it('accepts a missing registration id — the form starts blank', () => {
    expect(checkRepairFormParams({ location: 24 })).toEqual({
      valid: true,
      params: { registrationId: undefined, locationId: 24 },
    });
  });

  it('reports a problem for a missing provider id', () => {
    const check = checkRepairFormParams({ registration: 3 });
    expect(check.valid).toBe(false);
    if (!check.valid) {
      expect(check.problems).toContain('Provider is missing or not a valid number.');
    }
  });

  it('reports a problem for a non-numeric registration id', () => {
    const check = checkRepairFormParams({ registration: 'abc', location: 24 });
    expect(check.valid).toBe(false);
    if (!check.valid) {
      expect(check.problems).toContain('Registration is missing or not a valid number.');
    }
  });
});

describe('splitRegistrationName', () => {
  it('splits on the first space', () => {
    expect(splitRegistrationName('Denise Carter')).toEqual({
      firstName: 'Denise',
      lastName: 'Carter',
    });
  });

  it('keeps a single name as the first name', () => {
    expect(splitRegistrationName('Denise')).toEqual({ firstName: 'Denise', lastName: '' });
  });
});

describe('splitRegistrationContact', () => {
  it('treats a contact with @ as an email', () => {
    expect(splitRegistrationContact('denise@example.org')).toEqual({
      email: 'denise@example.org',
      phone: '',
    });
  });

  it('treats a contact without @ as a phone number', () => {
    expect(splitRegistrationContact('617-555-0100')).toEqual({ email: '', phone: '617-555-0100' });
  });
});

describe('buildRepairNote', () => {
  const base = {
    provider: 'Oak Hill Cleaners & Tailors',
    item: 'Jacket',
    problem: 'Broken zipper',
    firstName: 'Denise',
    lastName: 'Carter',
    email: '',
    phone: '617-555-0100',
  };

  it('names the provider, item, problem, name, and phone', () => {
    const note = buildRepairNote(base);
    expect(note).toContain('Repair note — Oak Hill Cleaners & Tailors');
    expect(note).toContain('Item: Jacket');
    expect(note).toContain('What is wrong: Broken zipper');
    expect(note).toContain('Name: Denise Carter');
    expect(note).toContain('Phone: 617-555-0100');
    expect(note).toContain('Bring this note with you to Oak Hill Cleaners & Tailors.');
  });

  it('includes the optional answers only when given', () => {
    const full = buildRepairNote({
      ...base,
      tried: 'yes',
      triedDetail: 'Sewed it once',
      brand: "Levi's",
      model: 'Trucker',
      year: "I don't know",
      email: 'denise@example.org',
    });
    expect(full).toContain('Tried to fix it before: Yes — Sewed it once');
    expect(full).toContain("Brand: Levi's");
    expect(full).toContain('Model: Trucker');
    expect(full).toContain("Year bought: I don't know");
    expect(full).toContain('Email: denise@example.org');

    const plain = buildRepairNote({ ...base, tried: 'no' });
    expect(plain).toContain('Tried to fix it before: No');
    expect(plain).not.toContain('Brand:');
    expect(plain).not.toContain('Model:');
    expect(plain).not.toContain('Year bought:');
    expect(plain).not.toContain('Email:');
  });
});
