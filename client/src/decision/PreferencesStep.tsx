import { useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ChoiceCards } from './ChoiceCards';
import { DecisionLayout } from './DecisionLayout';
import { StickyActionBar } from './StickyActionBar';
import { searchParamsFromJourney, WILLING_DISTANCES } from './journeySearchParams';
import {
  updateJourneyState,
  useJourneyState,
  type DecisionPriority,
  type RepairMode,
} from './journeyState';
import { DECISION_STEPS } from './steps';

/**
 * The preferences step ("What matters most right now?"), shared by the
 * five-step flow (`/decision/preferences`) and the #76 alias route
 * (`/decide/repair`). On the alias route this page asks all three of
 * #86's repair questions (see S2.3 below); Continue leads to the
 * travel step, which re-asks travel mode and location and then sends
 * the journey to `/search` or `/results` as a function of the answers.
 *
 * S2.3 (#86) revised the alias mapping: the repair page asks all three
 * of #86's fields, not only priority. The other two map onto answers
 * the flow already has — "How far do you want to go?" is the travel
 * step's willing distance, already in journey state and the URL — and
 * one is new: "How do you want to repair it?" has no home in the
 * five-step flow, so it is a new journey field (`repairMode`). The
 * alias route renders all three via the optional `repairFields` prop;
 * the five-step flow passes no such prop, so `/decision/preferences`
 * is unchanged. The state for all three fields is controlled by the
 * top-level `/decide/repair` page component (#86), which owns the
 * values — including priority, which this step otherwise owns itself
 * — and passes them down with their change handlers; this step only
 * renders them. The fields are optional: Continue needs only a
 * priority, so an older shared link without the new params still flows
 * (S1.4's degrade-gracefully rule), and the repair mode does not change
 * routing or results yet — see the S2.3 entry.
 *
 * The alias flow skips the recommendation step (it asks no question; it
 * presents the recommendation), so `back` on the alias points at the
 * items alias (`/decide/service-type`) rather than the recommendation
 * step, and the guards point at the alias entry points.
 */
export interface PreferencesStepRoutes {
  self: '/decision/preferences' | '/decide/repair';
  next: '/decision/travel';
  back: '/decision/recommendation' | '/decide/service-type';
  guardGoalTo: '/decision/goal' | '/decide';
  guardItemsTo: '/decision/items' | '/decide/service-type';
}

/** The #86 repair fields, controlled by the top-level page. */
export interface RepairFields {
  repairMode?: RepairMode;
  onRepairModeChange: (value: RepairMode) => void;
  priority?: DecisionPriority;
  onPriorityChange: (value: DecisionPriority) => void;
  willingDistance?: number;
  onWillingDistanceChange: (value: number) => void;
}

export interface PreferencesStepProps {
  routes: PreferencesStepRoutes;
  repairFields?: RepairFields;
}

const PRIORITIES = [
  {
    id: 'money',
    label: 'Saving money',
    description: 'Show confirmed free choices first, then paid choices.',
  },
  {
    id: 'time',
    label: 'Saving time',
    description: 'Show options with known hours first. Unknown timing will remain clearly labeled.',
  },
];

/**
 * The #86 repair-mode options. Labels and option wording are
 * provisional — #86 and the Figma inventory name the field ("repair
 * mode") but not their exact wording, and the Figma file is not
 * readable from here. The two options are the provider kinds the app
 * actually lists: a free repair event (Fixit Clinic) and a paid repair
 * shop.
 */
const REPAIR_MODES = [
  {
    id: 'event',
    label: 'At a free repair event',
    description: 'A Fixit Clinic or repair café, free.',
  },
  {
    id: 'shop',
    label: 'At a repair shop',
    description: 'A professional repair service, paid or to confirm.',
  },
];

export function PreferencesStep({ routes, repairFields }: PreferencesStepProps) {
  const navigate = useNavigate();
  const journey = useJourneyState();
  const [priority, setPriority] = useState<DecisionPriority | undefined>(journey.priority);
  const [showError, setShowError] = useState(false);

  // On the alias route the page component owns priority (see
  // RepairFields); on the five-step route this step owns it itself.
  const effectivePriority = repairFields ? repairFields.priority : priority;

  useEffect(() => {
    if (!journey.goal)
      void navigate({
        to: routes.guardGoalTo,
        search: searchParamsFromJourney(journey),
        replace: true,
      });
    else if (journey.items.length === 0)
      void navigate({
        to: routes.guardItemsTo,
        search: searchParamsFromJourney(journey),
        replace: true,
      });
  }, [journey.goal, journey.items.length, navigate, routes.guardGoalTo, routes.guardItemsTo, journey]);

  const handlePriorityChange = (value: DecisionPriority) => {
    setShowError(false);
    if (repairFields) {
      repairFields.onPriorityChange(value);
      return;
    }
    setPriority(value);
    const next = updateJourneyState({ priority: value });
    void navigate({
      to: routes.self,
      search: searchParamsFromJourney(next),
      replace: true,
    });
  };

  const continueJourney = () => {
    if (!effectivePriority) {
      setShowError(true);
      return;
    }
    const next = updateJourneyState({ priority: effectivePriority });
    void navigate({ to: routes.next, search: searchParamsFromJourney(next) });
  };

  return (
    <DecisionLayout
      currentStep={4}
      steps={DECISION_STEPS}
      mainClassName="decision-main--has-bar"
      onBack={() =>
        void navigate({ to: routes.back, search: searchParamsFromJourney(journey) })
      }
    >
      <p className="decision-kicker">Your priority</p>
      <h1 className="decision-title">What matters most right now?</h1>
      <p className="decision-intro">
        We only use this answer to order your list. Missing price or time data will never be treated
        as cheap or fast.
      </p>
      {showError && !effectivePriority && (
        <div className="decision-error-summary" role="alert">
          <strong>Choose what matters most to continue.</strong>
        </div>
      )}
      {repairFields && (
        <div className="decision-repair-fields">
          <p className="decision-field-label" id="repair-mode-label">
            How do you want to repair it?
          </p>
          <ChoiceCards
            ariaLabel="How do you want to repair it?"
            choices={REPAIR_MODES}
            value={repairFields.repairMode}
            onChange={(value) => repairFields.onRepairModeChange(value as RepairMode)}
          />
        </div>
      )}
      {repairFields && (
        <p className="decision-field-label" id="repair-priority-label">
          What matters most to you?
        </p>
      )}
      <ChoiceCards
        ariaLabel="Choose your priority"
        choices={PRIORITIES}
        value={effectivePriority}
        onChange={(value) => handlePriorityChange(value as DecisionPriority)}
      />
      {repairFields && (
        <div className="decision-repair-fields">
          <label className="decision-repair-distance">
            How far do you want to go?
            <select
              value={repairFields.willingDistance ?? ''}
              onChange={(event) => {
                const chosen = Number(event.target.value) || undefined;
                if (chosen !== undefined) repairFields.onWillingDistanceChange(chosen);
              }}
            >
              <option value="">Choose a distance</option>
              {WILLING_DISTANCES.map((distance) => (
                <option value={distance} key={distance}>
                  Up to {distance} {distance === 1 ? 'mile' : 'miles'}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {/* S10.4: the primary action lives in the sticky action bar (§11),
          not at the foot of the content. Moved, not copied. */}
      <StickyActionBar ariaLabel="Continue">
        <button className="decision-button" type="button" onClick={continueJourney}>
          Continue
        </button>
      </StickyActionBar>
    </DecisionLayout>
  );
}
