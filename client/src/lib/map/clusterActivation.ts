/** Cluster activation, as pure decisions (plan §3.2; S11.2) — kept
 * out of the provider so the "a button that does nothing" case is
 * testable without a map. Activating a cluster zooms to the
 * cluster's expansion zoom, centred on the cluster. If the cluster
 * cannot expand further, activation does not do nothing: it moves
 * focus to the first list entry in that cluster, so a keyboard user
 * is never stranded on a button that does nothing. Animation is
 * disabled when the user prefers reduced motion (handled by the
 * caller, which owns the map). */

export type ClusterActivation =
  | { action: 'zoom'; zoom: number }
  | { action: 'focus-first' };

export function resolveClusterActivation(args: {
  /** The map's zoom when the cluster is activated. */
  currentZoom: number;
  /** The zoom at which this cluster breaks apart
   * (`getClusterExpansionZoom`). */
  expansionZoom: number;
  /** The map's maximum zoom (overzoom past the tile maxzoom). */
  maxZoom: number;
}): ClusterActivation {
  // Already at or past the maximum zoom, or the expansion zoom is
  // past it, or the cluster would not expand by zooming (its
  // expansion zoom is at or below the current zoom): zooming cannot
  // help, so focus the first list entry in the cluster instead.
  if (
    args.currentZoom >= args.maxZoom ||
    args.expansionZoom > args.maxZoom ||
    args.expansionZoom <= args.currentZoom
  ) {
    return { action: 'focus-first' };
  }
  return { action: 'zoom', zoom: args.expansionZoom };
}

/** The first member of a cluster in list order: the cluster's
 * leaves in the order the list shows them, so "first list entry in
 * that cluster" means the same entry the list shows first. Returns
 * null when no member is in the list. */
export function firstMemberInListOrder(
  memberIds: number[],
  orderedIds: number[],
): number | null {
  const members = new Set(memberIds);
  for (const id of orderedIds) {
    if (members.has(id)) return id;
  }
  return null;
}

/** The count a cluster button shows as text (plan §3.2): the count
 * is text, not colour alone — "12 providers", never a bare dot. */
export function clusterCountText(count: number): string {
  return count === 1 ? '1 provider' : `${count} providers`;
}

/** The whole cluster announcement (plan §7, S11.4): the count plus
 * what activating it does, as one sentence from this one function —
 * the provider never builds it by joining English fragments at the
 * call site, so a later language surface translates one string. */
export function clusterAriaLabel(count: number): string {
  return `${clusterCountText(count)} in this area — press Enter to zoom in`;
}
