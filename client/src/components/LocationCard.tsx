import React from 'react';
import type { Location } from '../lib/types';
import { MARKER_LABELS } from '../lib/types';
import './LocationCard.css';

export interface LocationCardProps {
  location: Location;
  onClick: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  isHovered?: boolean;
  isSelected?: boolean;
}

const LocationCard: React.FC<LocationCardProps> = ({
  location,
  onClick,
  onMouseEnter,
  onMouseLeave,
  isHovered = false,
  isSelected = false,
}) => {
  let isOpen = null;
  const hours = location.hours || (location as any).opening_hours;
  if (hours) {
    const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const todayHours = hours.split('; ').find((d: string) => d.startsWith(todayStr));
    if (todayHours) {
      if (todayHours.includes('Closed')) {
        isOpen = false;
      } else {
        isOpen = true;
      }
    }
  }

  return (
    <div
      className={`location-card ${isHovered ? 'is-hovered' : ''} ${isSelected ? 'is-selected' : ''}`}
      data-location-id={location.id}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onClick();
      }}
    >
      <div className="location-card-header">
        <h3 className="location-card-name">{location.name}</h3>
        {/* The badge shows the legend's cost words, not the raw type
          (S4.7): "community" meant nothing to a reader, and "mixed"
          would mean less. */}
        <span className="location-card-type">
          {location.source === 'bcyf'
            ? 'BCYF Center'
            : (MARKER_LABELS[location.type] ?? 'Cost to confirm')}
        </span>
      </div>

      {hours && (
        <div
          className={`location-card-hours ${isOpen === true ? 'is-open' : isOpen === false ? 'is-closed' : ''}`}
        >
          <span className="location-card-hours-dot"></span>
          <span className="location-card-hours-label">
            {isOpen === true ? 'Open' : isOpen === false ? 'Closed' : 'Hours available'}
          </span>
        </div>
      )}

      <p className="location-card-address">{location.address}</p>

      <div className="location-card-activities">
        {(location.activities || []).map((activity, idx) => (
          <span key={idx} className="location-card-activity-tag">
            {activity.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </span>
        ))}
      </div>

      <div className="location-card-footer">
        <div className="location-card-source">
          <span className="location-card-source-icon" aria-hidden="true">
            ✓
          </span>
          {/* Same cost words as the legend (S4.7) — the old
            "Community location" / "Professional service" split came
            from the data source, not the cost, and called every
            OpenStreetMap row a community location. */}
          {location.source === 'bcyf'
            ? 'BCYF Center'
            : (MARKER_LABELS[location.type] ?? 'Cost to confirm')}
        </div>
        {location.cost_tier && <span className="location-card-cost">{location.cost_tier}</span>}

        <div className="location-card-meta">
          {location.walk_minutes && location.mbta_station && (
            <span className="location-card-transit">
              🚶 {location.walk_minutes}m from {location.mbta_station}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationCard;
