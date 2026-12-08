import { useState } from 'react';
import './MapLegend.css';

interface LegendCategory {
  key: string;
  /** CSS background for the dot — a solid colour, or a split gradient
   * for a category that holds two colours (S4.7 'mixed'). */
  color: string;
  label: string;
  count?: number;
}

interface MapLegendProps {
  categories: LegendCategory[];
  /** The key currently filtering the map and the list, or null for all. */
  activeKey?: string | null;
  /** Called with the picked key, or null when the filter clears. */
  onSelect?: (key: string | null) => void;
  /** In-flow (S4.9): the legend sits in the results list or the sheet
   * as a normal block, not as an overlay on the map. */
  inFlow?: boolean;
}

/** The map legend (S4.7, Issue #74). Every entry is a filter, not a
 * label: clicking one filters the map and the list to that colour's
 * providers, and the counts are the providers in each colour in the
 * current set — so the legend, the markers, and the list always agree.
 * Clicking the active entry, or "Show all providers", clears the
 * filter. Categories with no providers in the current set are not
 * listed at all. */
export default function MapLegend({ categories, activeKey = null, onSelect, inFlow = false }: MapLegendProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={`map-legend${isCollapsed ? ' collapsed' : ''}${inFlow ? ' map-legend--in-flow' : ''}`}>
      <div className="map-legend-header" onClick={() => setIsCollapsed(!isCollapsed)}>
        <h3 className="map-legend-title">Legend</h3>
        <button
          className="map-legend-toggle"
          aria-label={isCollapsed ? 'Expand legend' : 'Collapse legend'}
        >
          {isCollapsed ? '+' : '−'}
        </button>
      </div>

      {!isCollapsed && (
        <div className="map-legend-content">
          {categories.map((cat) => {
            const isActive = activeKey === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                className={`map-legend-item ${isActive ? 'is-active' : ''}`}
                aria-pressed={isActive}
                aria-label={
                  isActive
                    ? `Showing only ${cat.label} providers — select to show all providers`
                    : `Show only ${cat.label} providers`
                }
                onClick={() => onSelect?.(isActive ? null : cat.key)}
              >
                <span
                  className="map-legend-color"
                  style={{ background: cat.color }}
                  aria-hidden="true"
                />
                <span className="map-legend-label">{cat.label}</span>
                {cat.count !== undefined && <span className="map-legend-count">{cat.count}</span>}
              </button>
            );
          })}
          {activeKey !== null && (
            <button
              type="button"
              className="map-legend-show-all"
              onClick={() => onSelect?.(null)}
            >
              Show all providers
            </button>
          )}
        </div>
      )}
    </div>
  );
}
