/**
 * Provider registration requests: record a request (name + contact) for a
 * provider. A registration is a request recorded in the sandbox, not a live
 * booking — the provider still confirms by phone.
 * @module api/registrations
 */

import { API_BASE, fetchJSON } from './client';

export interface Registration {
  id: number;
  location_id: number;
  name: string;
  contact: string;
  created_at: string;
}

export interface CreateRegistrationInput {
  location_id: number;
  name: string;
  contact: string;
}

/**
 * Records a registration request for a provider.
 * @category Client
 * @param input - The provider id, the requester's name, and a phone number
 * or email address.
 * @returns A promise that resolves to the recorded registration.
 * @example
 * const registration = await createRegistration({ location_id: 12, name: 'Denise', contact: '617-555-0100' });
 */
export async function createRegistration(input: CreateRegistrationInput): Promise<Registration> {
  const raw = await fetchJSON<{ data: Registration }>(`${API_BASE}/registrations`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return raw.data;
}

/**
 * Lists the registration requests recorded for one provider.
 * @category Client
 * @param locationId - The provider's location id.
 * @returns A promise that resolves to the recorded registrations.
 * @example
 * const requests = await listRegistrations(12);
 */
export async function listRegistrations(locationId: number): Promise<Registration[]> {
  const raw = await fetchJSON<{ data: Registration[] }>(
    `${API_BASE}/registrations?location_id=${locationId}`,
  );
  return raw.data;
}
