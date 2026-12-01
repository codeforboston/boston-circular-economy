/**
 * DISPLAY-ONLY impact estimates, mirroring the server's impact policy
 * (server/src/services/impactPolicy.ts). The server is the single source of
 * truth: these values are never sent to the API and are used only to preview
 * expected impact in the UI.
 * @module co2
 */

/**
 * Estimated CO2 emissions prevented (in kg) for each type of action.
 * Mirrors the server policy for preview purposes only.
 * @category Client
 */
export const CO2_PER_ACTION: Record<string, number> = {
  repair: 5.8,
  donate: 3.2,
  swap: 4.5,
  recycle: 1.5,
  mend: 2.8,
  refurbish: 6.2,
  compost: 0.8,
};

/**
 * Credits awarded for each type of action.
 * Mirrors the server policy for preview purposes only.
 * @category Client
 */
export const CREDITS_PER_ACTION: Record<string, number> = {
  repair: 2,
  donate: 2,
  swap: 3,
  recycle: 1,
  mend: 2,
  refurbish: 3,
  compost: 1,
};

/**
 * Converts a given amount of prevented CO2 into a relatable real-world metric.
 * @category Client
 * @param co2Kg - The amount of CO2 prevented in kg.
 * @returns A string describing the equivalency (e.g., phone charges).
 * @example
 * const desc = getEquivalency(5.2);
 */
export function getEquivalency(co2Kg: number): string {
  const phoneCharges = Math.round(co2Kg * 16.5);
  if (phoneCharges > 0) return `Like charging your phone ${phoneCharges} times`;
  return `Every bit helps!`;
}

/**
 * Estimates (display-only) the environmental impact and credits for a single action type.
 * @category Client
 * @param actionType - The type of action performed (e.g., 'repair', 'donate').
 * @returns An object containing the estimated CO2 saved (kg), credits earned, and a text equivalency.
 * @see getEquivalency
 * @example
 * const impact = estimateImpact('repair');
 */
export function estimateImpact(actionType: string) {
  const co2 = CO2_PER_ACTION[actionType] || 0;
  const credits = CREDITS_PER_ACTION[actionType] || 0;
  return { co2, credits, equivalency: getEquivalency(co2) };
}

/**
 * Estimates (display-only) the combined environmental impact and credits for multiple actions.
 * @category Client
 * @param actionTypes - An array of action types performed.
 * @returns An object containing the aggregated CO2 saved (kg), total credits, text equivalency, and count.
 * @see estimateImpact
 * @example
 * const totalImpact = estimateMultiImpact(['repair', 'donate']);
 */
export function estimateMultiImpact(actionTypes: string[]) {
  const co2 = actionTypes.reduce((sum, a) => sum + (CO2_PER_ACTION[a] || 0), 0);
  const credits = actionTypes.reduce((sum, a) => sum + (CREDITS_PER_ACTION[a] || 0), 0);
  return {
    co2: Math.round(co2 * 10) / 10,
    credits,
    equivalency: getEquivalency(co2),
    count: actionTypes.length,
  };
}
