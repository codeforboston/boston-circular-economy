import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import {
  hydrateJourneyFromSearch,
  parseDecisionSearchParams,
  PreferencesStep,
  searchParamsFromJourney,
  updateJourneyState,
  useJourneyState,
  type DecisionPriority,
  type RepairMode,
} from '../../decision';

/**
 * #76 alias route: `/decide/repair` renders the preferences step — the
 * first repair question ("What matters most to you?", money or time).
 * Continue leads to the travel step (`/decision/travel`, which has no
 * alias), which asks the remaining repair question (how far) and then
 * sends the journey to `/search` or `/results` as a function of the
 * answers. The alias flow skips the recommendation step, which asks no
 * question, so Back here returns to `/decide/service-type`.
 *
 * S2.3 (#86) revised the mapping: this page now asks all three of
 * #86's repair fields, not only priority. "How do you want to repair
 * it?" is a new journey field (`repairMode`, `repairMode=` in the URL)
 * — it had no home in the five-step flow — and "How far do you want
 * to go?" is the travel step's willing distance, already in journey
 * state and the URL (`distance=`), rendered here as well so the page
 * asks it before travel does. The state for all three fields is
 * controlled by this top-level page component, per #86: it owns the
 * values, passes them down to the shared step with their change
 * handlers, and each change writes the store and syncs the URL with a
 * replace navigation, the S1.4 pattern, so a shared link opens with
 * the answers pre-filled. The fields are optional and the repair mode
 * does not change routing or results yet — see the S2.3 entry.
 */
export const Route = createFileRoute('/decide/repair')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
  },
  component: RepairPage,
});

function RepairPage() {
  const navigate = useNavigate();
  const journey = useJourneyState();
  // beforeLoad hydrates the journey from the URL before first render,
  // so these start from the shared link's answers when present.
  const [repairMode, setRepairMode] = useState<RepairMode | undefined>(journey.repairMode);
  const [priority, setPriority] = useState<DecisionPriority | undefined>(journey.priority);
  const [willingDistance, setWillingDistance] = useState<number | undefined>(
    journey.willingDistance,
  );

  const syncField = (patch: {
    repairMode?: RepairMode;
    priority?: DecisionPriority;
    willingDistance?: number;
  }) => {
    const stored = updateJourneyState(patch);
    void navigate({
      to: '/decide/repair',
      search: searchParamsFromJourney(stored),
      replace: true,
    });
  };

  return (
    <PreferencesStep
      routes={{
        self: '/decide/repair',
        next: '/decision/travel',
        back: '/decide/service-type',
        guardGoalTo: '/decide',
        guardItemsTo: '/decide/service-type',
      }}
      repairFields={{
        repairMode,
        onRepairModeChange: (value) => {
          setRepairMode(value);
          syncField({ repairMode: value });
        },
        priority,
        onPriorityChange: (value) => {
          setPriority(value);
          syncField({ priority: value });
        },
        willingDistance,
        onWillingDistanceChange: (value) => {
          setWillingDistance(value);
          syncField({ willingDistance: value });
        },
      }}
    />
  );
}
