/**
 * Search URL contract (#75) — parameter parsing and validation for /search.
 *
 * The route's search type keeps the raw string values so that a bad value
 * can be reported on the page in plain words instead of failing the route.
 * `checkSearchParams` is the strict check the page runs.
 */

export type ServiceType = 'repair' | 'reuse' | 'donate';

export type ItemCategory =
  | 'shoes'
  | 'electronics'
  | 'clothing'
  | 'books'
  | 'furniture'
  | 'tools';

export const ITEM_CATEGORIES: ItemCategory[] = [
  'shoes',
  'electronics',
  'clothing',
  'books',
  'furniture',
  'tools',
];

export const SERVICE_TYPES: ServiceType[] = ['repair', 'reuse', 'donate'];

/** Upper bound on the radius in miles (provisional, S1.1). */
export const MAX_RADIUS_MILES = 50;

export function isItemCategory(value: string): value is ItemCategory {
  return (ITEM_CATEGORIES as string[]).includes(value);
}

function isServiceType(value: string): value is ServiceType {
  return (SERVICE_TYPES as string[]).includes(value);
}

/**
 * Raw search params as carried by the router. Values stay strings here,
 * except zipcode: the router parses search values and coerces
 * numeric-looking ones to numbers, so a ZIP without a leading zero (90210)
 * arrives as a number while a Boston ZIP (02131) arrives as a string.
 * The ZIP is kept in whatever form the router gave it so the URL it
 * writes back stays clean (a string '90210' would be re-serialised
 * quoted, as %2290210%22); `checkSearchParams` normalises it to a
 * five-digit string before validating.
 */
export interface SearchParams {
  zipcode?: string | number;
  radius?: number;
  category?: string;
  'service-type'?: string;
}

/** Coerce the router's raw search object into SearchParams. */
export function parseSearchParams(raw: Record<string, unknown>): SearchParams {
  const asString = (value: unknown): string | undefined =>
    typeof value === 'string' ? value : undefined;
  const zipcodeRaw = raw.zipcode;
  const zipcode =
    typeof zipcodeRaw === 'string' ||
    (typeof zipcodeRaw === 'number' && Number.isInteger(zipcodeRaw))
      ? zipcodeRaw
      : undefined;
  const radiusRaw = raw.radius;
  const radius =
    typeof radiusRaw === 'string' || typeof radiusRaw === 'number'
      ? Number(radiusRaw)
      : undefined;
  return {
    zipcode,
    radius,
    category: asString(raw.category),
    'service-type': asString(raw['service-type']),
  };
}

export interface ValidSearchParams {
  zipcode: string;
  radius: number;
  category?: ItemCategory;
  serviceType: ServiceType;
}

export type SearchCheck =
  | { valid: true; params: ValidSearchParams }
  | { valid: false; problems: string[] };

/**
 * Strict check of the four #75 params. A missing category means "all
 * categories" (provisional leniency, S1.1 — it keeps the "Other item" path
 * working); a missing or invalid zipcode, radius, or service-type is a
 * bad param and the page shows the designed error state.
 */
export function checkSearchParams(search: SearchParams): SearchCheck {
  const problems: string[] = [];

  // A numeric ZIP (see SearchParams) is stringified here; a four-digit
  // number can only be a leading-zero ZIP passed as a number (2131 means
  // 02131), so it is left-padded before the five-digit check.
  const zipcode =
    typeof search.zipcode === 'number'
      ? String(search.zipcode).padStart(5, '0')
      : search.zipcode;

  if (!zipcode) {
    problems.push('The ZIP code is missing from the link.');
  } else if (!/^\d{5}$/.test(zipcode)) {
    problems.push('The ZIP code must be exactly five digits.');
  }

  if (search.radius === undefined || Number.isNaN(search.radius)) {
    problems.push('The search radius is missing from the link.');
  } else if (!Number.isFinite(search.radius) || search.radius <= 0) {
    problems.push('The search radius must be more than zero miles.');
  } else if (search.radius > MAX_RADIUS_MILES) {
    problems.push(`The search radius must be ${MAX_RADIUS_MILES} miles or less.`);
  }

  if (search.category !== undefined && !isItemCategory(search.category)) {
    problems.push(
      'The item category must be shoes, electronics, clothing, books, furniture, or tools.',
    );
  }

  if (!search['service-type']) {
    problems.push('The service type is missing from the link.');
  } else if (!isServiceType(search['service-type'])) {
    problems.push('The service type must be repair, reuse, or donate.');
  }

  if (problems.length > 0) return { valid: false, problems };

  return {
    valid: true,
    params: {
      zipcode: zipcode as string,
      radius: search.radius as number,
      category: search.category as ItemCategory | undefined,
      serviceType: search['service-type'] as ServiceType,
    },
  };
}

export function serviceTypeLabel(serviceType: ServiceType): string {
  switch (serviceType) {
    case 'repair':
      return 'repair';
    case 'reuse':
      return 'reuse';
    case 'donate':
      return 'donation';
  }
}

export function serviceTypeTitle(serviceType: ServiceType): string {
  switch (serviceType) {
    case 'repair':
      return 'Your repair options';
    case 'reuse':
      return 'Your reuse options';
    case 'donate':
      return 'Your donation options';
  }
}
