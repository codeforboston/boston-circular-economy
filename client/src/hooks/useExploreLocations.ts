/**
 * @module useExploreLocations
 * @description Custom hook for managing state, data fetching, and filtering logic for the Explore page.
 */
import { useState, useEffect, useMemo, useCallback } from 'react';
import { getAllLocations } from '../lib/api';
import { requestIdOf } from '../lib/api/client';
import type { Location } from '../lib/types';
import { findNearestStation, getNearbyLines } from '../lib/mbta';

/** What the list and the map say when the providers do not load
 * (S4.8). Plain words, not the fetch error — the raw message (for
 * example "Failed to fetch") says nothing about what to do. */
export const EXPLORE_PROVIDERS_ERROR =
  'We could not load the providers. Check your connection and try again.';

export function useExploreLocations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // The request id of the failed load (S8.3), if the server gave one:
  // the error state shows it so the user can quote it in feedback,
  // and the team can find the request in the server log from it.
  const [errorRequestId, setErrorRequestId] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [activeActivity, setActiveActivity] = useState<string | null>(null);
  const [activeMBTA, setActiveMBTA] = useState('all');
  // Legend filter (S4.7): the marker colour the map and the list show.
  // Null means all colours. The pick stays across other filter
  // changes — the legend counts always describe the current set, so a
  // count of 0 explains an empty list, and "Show all providers"
  // clears it. No silent reset.

  const [activeCostKind, setActiveCostKind] = useState<string | null>(null);

  // Selection
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [showActivityForm, setShowActivityForm] = useState(false);

  // Map Bounds
  const [mapMoved, setMapMoved] = useState(false);
  const [mapBounds, setMapBounds] = useState<{
    north: number;
    south: number;
    east: number;
    west: number;
  } | null>(null);
  const [boundsFilter, setBoundsFilter] = useState<{
    north: number;
    south: number;
    east: number;
    west: number;
  } | null>(null);

  // Fetch locations and enrich with MBTA proximity. The fetch is a
  // callback so the failure state can retry it (S4.8) — the sidebar
  // and the map area both offer the same retry.
  const loadLocations = useCallback(() => {
    setLoading(true);
    setError(null);
    setErrorRequestId(null);
    getAllLocations()
      .then((locs) => {
        // Enrich each location with nearest MBTA station
        const enriched = locs.map((loc) => {
          const nearest = findNearestStation(loc.lat, loc.lng);
          if (nearest) {
            return {
              ...loc,
              mbta_line: nearest.line,
              mbta_station: nearest.name,
              walk_minutes: nearest.walkMinutes,
            };
          }
          return loc;
        });
        setLocations(enriched);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(EXPLORE_PROVIDERS_ERROR);
        setErrorRequestId(requestIdOf(err));
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  // Derive unique activities from data
  const activityFilters = useMemo(() => {
    const activities = new Map<string, number>();
    for (const loc of locations) {
      if (loc.activities) {
        for (const a of loc.activities) {
          activities.set(a, (activities.get(a) || 0) + 1);
        }
      }
    }
    return Array.from(activities.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({ key, count }));
  }, [locations]);

  // Filter locations. The cost-kind counts are taken from the set
  // before the legend filter is applied, so every legend entry shows
  // the providers it would show — the counts and the filter agree.
  const baseFilteredLocations = useMemo(() => {
    let result = locations;

    if (boundsFilter) {
      result = result.filter(
        (l) =>
          l.lat <= boundsFilter.north &&
          l.lat >= boundsFilter.south &&
          l.lng <= boundsFilter.east &&
          l.lng >= boundsFilter.west,
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (l) =>
          l.name?.toLowerCase().includes(q) ||
          l.address?.toLowerCase().includes(q) ||
          l.activities?.some((a) => a.toLowerCase().includes(q)),
      );
    }

    if (activeActivity) {
      result = result.filter((l) => l.activities?.includes(activeActivity));
    }

    if (activeMBTA !== 'all') {
      result = result.filter((l) => {
        const lines = getNearbyLines(l.lat, l.lng);
        return lines.includes(activeMBTA);
      });
    }

    return result;
  }, [locations, searchQuery, activeActivity, activeMBTA, boundsFilter]);

  /** Providers per marker colour in the current set, before the legend
   * filter (S4.7). Only colours present in the set are listed, so a
   * category with no providers — BCYF today — never appears. */
  const costKindCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const loc of baseFilteredLocations) {
      counts.set(loc.type, (counts.get(loc.type) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({ key, count }));
  }, [baseFilteredLocations]);

  const filteredLocations = useMemo(() => {
    if (!activeCostKind) return baseFilteredLocations;
    return baseFilteredLocations.filter((l) => l.type === activeCostKind);
  }, [baseFilteredLocations, activeCostKind]);

  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === selectedId) || null,
    [locations, selectedId],
  );

  const handleMarkerClick = useCallback((id: number) => {
    setSelectedId(id);
  }, []);

  const handleCardClick = useCallback((loc: Location) => {
    setSelectedId(loc.id);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedId(null);
  }, []);

  const handleMapMove = useCallback(
    (bounds: { north: number; south: number; east: number; west: number }) => {
      setMapBounds(bounds);
      setMapMoved(true);
    },
    [],
  );

  const handleSearchArea = useCallback(() => {
    if (mapBounds) {
      setBoundsFilter(mapBounds);
      setMapMoved(false);
    }
  }, [mapBounds]);

  // Reset bounds filter when other filters change
  useEffect(() => {
    setBoundsFilter(null);
    setMapMoved(false);
  }, [searchQuery, activeActivity, activeMBTA]);

  return {
    locations,
    loading,
    error,
    errorRequestId,
    retry: loadLocations,
    searchQuery,
    setSearchQuery,
    activeActivity,
    setActiveActivity,
    activeMBTA,
    setActiveMBTA,
    activeCostKind,
    setActiveCostKind,
    costKindCounts,
    selectedId,
    setSelectedId,
    hoveredId,
    setHoveredId,
    showActivityForm,
    setShowActivityForm,
    mapMoved,
    handleSearchArea,
    activityFilters,
    filteredLocations,
    selectedLocation,
    handleMarkerClick,
    handleCardClick,
    handleCloseDetail,
    handleMapMove,
  };
}
