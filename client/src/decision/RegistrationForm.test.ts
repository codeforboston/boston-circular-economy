import { describe, expect, it } from 'vitest';
import { isPlausibleContact, validateRegistrationInput } from './RegistrationForm';

describe('isPlausibleContact', () => {
  it('accepts a plain phone number', () => {
    expect(isPlausibleContact('617-555-0100')).toBe(true);
  });

  it('accepts a phone number with spaces and a leading +1', () => {
    expect(isPlausibleContact('+1 617 555 0100')).toBe(true);
  });

  it('accepts an email address', () => {
    expect(isPlausibleContact('denise@example.org')).toBe(true);
  });

  it('rejects a short string that is neither', () => {
    expect(isPlausibleContact('call me')).toBe(false);
  });

  it('rejects an email-shaped string with nothing after the dot', () => {
    expect(isPlausibleContact('denise@example.')).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(isPlausibleContact('')).toBe(false);
  });
});

describe('validateRegistrationInput', () => {
  it('passes for a name and a phone number', () => {
    expect(validateRegistrationInput('Denise', '617-555-0100')).toEqual({});
  });

  it('passes for a name and an email address', () => {
    expect(validateRegistrationInput('Denise', 'denise@example.org')).toEqual({});
  });

  it('requires a name', () => {
    const errors = validateRegistrationInput('   ', '617-555-0100');
    expect(errors.name).toMatch(/name/i);
    expect(errors.contact).toBeUndefined();
  });

  it('requires a contact', () => {
    const errors = validateRegistrationInput('Denise', '   ');
    expect(errors.contact).toMatch(/phone number or an email/i);
    expect(errors.name).toBeUndefined();
  });

  it('rejects a contact that is neither a phone number nor an email address', () => {
    const errors = validateRegistrationInput('Denise', 'call me');
    expect(errors.contact).toMatch(/phone number or an email/i);
  });

  it('reports both missing fields at once', () => {
    const errors = validateRegistrationInput('', '');
    expect(errors.name).toBeDefined();
    expect(errors.contact).toBeDefined();
  });
});
