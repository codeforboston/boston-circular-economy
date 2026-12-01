/** The one tile-style URL and attribution for the map (S11.1, Epic
 * E11). Swapping tile sources changes this file only.
 *
 * Style: OpenFreeMap positron
 * (`https://tiles.openfreemap.org/styles/positron`), settled by the
 * S11.0 spike (`files/redesign/MAPLIBRE-TILE-SPIKE.md`): no key, no
 * account, no billing, commercial use allowed, terms verified against
 * OpenFreeMap's own pages Nov 24, 2026. Liberty
 * (`https://tiles.openfreemap.org/styles/liberty`) is the verified
 * alternate, one line away. Positron is the quieter background, so
 * provider markers stand out on it.
 *
 * Pin only the stable style URL, never a dated tile path: the style
 * JSON resolves the current TileJSON and tile version itself (the
 * TileJSON points at a versioned path such as
 * `planet/20261122_124456_pt/{z}/{x}/{y}.pbf`, which changes with
 * each data build). Never a key here, ever (ADR-001: no key in the
 * client bundle).
 *
 * Attribution comes from the style's TileJSON and is rendered
 * automatically by MapLibre — the provider must not set attribution
 * to `false` and the gates check it is present and not clipped.
 * The TileJSON's own wording (live, sha d60d9c01…) reads
 * "OpenFreeMap © OpenMapTiles Data from OpenStreetMap" — no em
 * dash between "© OpenMapTiles" and "Data from" — so the rendered
 * attribution is missing it too (S12.2). The map therefore does
 * not take the TileJSON wording as-is: `correctMapAttribution`
 * below sets the `openmaptiles` source's attribution to
 * MAP_ATTRIBUTION_HTML, which keeps the TileJSON's links and adds
 * the dash. MapLibre's own loader gives a style-level attribution
 * priority over the TileJSON's (`loadTileJson` extends the TileJSON
 * with the style's source options), so the corrected wording is
 * what renders. The plain-text wording, for the record:
 * "OpenFreeMap © OpenMapTiles — Data from OpenStreetMap". */
import type { TransformStyleFunction } from 'maplibre-gl';

export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

/** Plain-text attribution wording from the live TileJSON, for tests
 * and for any surface that states the attribution in words. The map
 * itself renders the linked form from the TileJSON. */
export const MAP_ATTRIBUTION_TEXT = 'OpenFreeMap © OpenMapTiles — Data from OpenStreetMap';

/** The attribution the map actually renders (S12.2): the TileJSON's
 * linked wording with the em dash the TileJSON itself omits. The
 * links are the TileJSON's own — OpenFreeMap, © OpenMapTiles, and
 * the OpenStreetMap copyright page — so the ODbL attribution keeps
 * its links; only the dash is added. */
export const MAP_ATTRIBUTION_HTML =
  '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> ' +
  '<a href="https://www.openmaptiles.org/" target="_blank">&copy; OpenMapTiles</a> — Data from ' +
  '<a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>';

/** Style transform (S12.2): give the `openmaptiles` source the
 * corrected attribution before the style commits, so the map
 * renders the dash the TileJSON omits. Passed as the Map
 * constructor's `transformStyle` — it runs on the fetched style
 * document, before commit, on the first load and on every later
 * setStyle. A style with no `openmaptiles` source passes through
 * unchanged, so a future tile source that carries its own correct
 * attribution is never touched. */
export const correctMapAttribution: TransformStyleFunction = (
  _previous,
  next,
) => {
  const source = next.sources['openmaptiles'];
  if (!source) return next;
  return {
    ...next,
    sources: {
      ...next.sources,
      openmaptiles: {
        ...source,
        attribution: MAP_ATTRIBUTION_HTML,
      },
    },
  };
};

/** The TileJSON maxzoom is 14 (S11.0 spike): no tiles are served
 * above 14 — z15+ tile requests return 200 with 0 bytes. The map
 * itself may still zoom past 14, to 16: above 14 MapLibre overzooms
 * the z14 vectors, re-rendering the same geometry at larger scale,
 * and labels and lines stay sharp because they are drawn from vector
 * data, not stretched pixels. That overzoom is what the plan's
 * cluster rule needs (clustering stops at zoom 15, every provider
 * its own button) and what MapView's fly-to-16 for a picked provider
 * needs — capping the map at 14 would break both. Provisional
 * (S11.2), revisable: the spike established overzoom is normal
 * MapLibre behaviour with vector tiles. */
export const MAP_MAX_ZOOM = 16;
