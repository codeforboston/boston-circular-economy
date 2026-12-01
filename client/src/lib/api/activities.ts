/**
 * Activities and Impact Stats API resource for Boston Circular Economy.
 * @module api/activities
 */

import type { Activity, ImpactStats } from '../types';
import { API_BASE, fetchJSON } from './client';

/**
 * Payload accepted when logging a new activity.
 * co2_saved and credits are intentionally excluded — the server derives them.
 * @category Client
 */
export type NewActivityInput = Omit<Activity, 'id' | 'co2_saved' | 'credits'>;

/* ── Activities ── */

/**
 * Fetches all global activities from the API.
 * @category Client
 * @returns A promise that resolves to an array of activities.
 * @example
 * const activities = await getActivities();
 */
export async function getActivities(): Promise<Activity[]> {
  const res = await fetchJSON<{ data: Activity[] }>(`${API_BASE}/activities`);
  return res.data;
}

/**
 * Logs a new activity to the API.
 * @category Client
 * @param activity - The activity data to log (without the ID).
 * @returns A promise that resolves to the created activity.
 * @example
 * const newActivity = await logActivity({ date: new Date().toISOString(), action: 'repair', item: 'Toaster', savings: 10 });
 */
export async function logActivity(activity: NewActivityInput): Promise<Activity> {
  const res = await fetchJSON<{ data: Activity }>(`${API_BASE}/activities`, {
    method: 'POST',
    body: JSON.stringify(activity),
  });
  return res.data;
}

/**
 * Deletes an activity the user logged (e.g. logged by mistake).
 * @category Client
 * @param id The activity id to delete.
 */
export async function deleteActivity(id: number | string): Promise<void> {
  await fetchJSON<unknown>(`${API_BASE}/activities/${id}`, { method: 'DELETE' });
}

/* ── Impact Stats ── */

/**
 * Fetches aggregated impact statistics from the API.
 * @category Client
 * @returns A promise that resolves to the impact statistics.
 * @example
 * const stats = await getImpactStats();
 */
export async function getImpactStats(): Promise<ImpactStats> {
  const res = await fetchJSON<{ data: ImpactStats }>(`${API_BASE}/activities/stats`);
  return res.data;
}

/**
 * Computes impact statistics locally from a given array of activities.
 * @category Client
 * @param activities - The array of activities to process.
 * @returns The computed impact statistics.
 * @example
 * const stats = computeImpactStats([{ items_diverted: 1, co2_prevented: 5, money_saved: 10, credits_earned: 5 }]);
 */
export function computeImpactStats(activities: Activity[]): ImpactStats {
  return activities.reduce(
    (acc, a) => ({
      items_diverted: acc.items_diverted + 1,
      co2_prevented: acc.co2_prevented + (a.co2_saved || 0),
      money_saved: acc.money_saved + (a.savings || 0),
      credits_earned: acc.credits_earned + (a.credits || 0),
    }),
    { items_diverted: 0, co2_prevented: 0, money_saved: 0, credits_earned: 0 },
  );
}
