/** The map region's announcement (plan §7, S11.4): the map is a
 * supplementary view, and the announcement says how many providers
 * it shows and where the full details live — the list. The count is
 * part of the sentence, not a second string joined at the call site,
 * so the whole announcement comes from this one function. The static
 * per-page label (MapView's `mapLabel`) is the pre-load announcement;
 * once the providers arrive, MapView replaces it with this one. */
export function mapAriaLabel(count: number): string {
  return count === 1
    ? 'Map view of 1 provider. Use the list for full details and contact information.'
    : `Map view of ${count} providers. Use the list for full details and contact information.`;
}
