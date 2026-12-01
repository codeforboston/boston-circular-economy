import { describe, expect, it } from 'vitest';
import { mapAriaLabel } from './mapAriaLabel';

describe('mapAriaLabel', () => {
  it('announces the count and the list as the full-details surface', () => {
    expect(mapAriaLabel(147)).toBe(
      'Map view of 147 providers. Use the list for full details and contact information.',
    );
  });

  it('says "1 provider" in the singular', () => {
    expect(mapAriaLabel(1)).toBe(
      'Map view of 1 provider. Use the list for full details and contact information.',
    );
  });

  it('says "0 providers" when nothing is mapped', () => {
    expect(mapAriaLabel(0)).toBe(
      'Map view of 0 providers. Use the list for full details and contact information.',
    );
  });
});
