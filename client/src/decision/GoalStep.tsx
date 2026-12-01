import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { ChoiceCards } from './ChoiceCards';
import { DecisionLayout } from './DecisionLayout';
import { StickyActionBar } from './StickyActionBar';
import { searchParamsFromJourney } from './journeySearchParams';
import { updateJourneyState, useJourneyState, type DecisionGoal } from './journeyState';
import { DECISION_STEPS } from './steps';

/**
 * The goal step ("What would you like to do?"), shared by the
 * five-step flow (`/decision/goal`) and the #76 alias route (`/decide`).
 *
 * The step asks the service-type question — repair, reuse, circular,
 * recycle — so both shapes of the flow render this one component; only
 * the navigation targets differ. `self` is this route's own path (the
 * choice sync navigates back to it with `replace`); `next` is where
 * Continue goes once a goal is chosen.
 */
export interface GoalStepRoutes {
  self: '/decision/goal' | '/decide';
  next: '/decision/items' | '/decide/service-type';
}

const GOALS = [
  {
    id: 'repair',
    label: 'Repair it',
    description: 'Keep the item in use if a practical repair is available.',
    hint: 'Recommended starting point',
  },
  {
    id: 'reuse',
    label: 'Give it to someone else',
    description: 'Look for reuse or donation choices.',
  },
  {
    id: 'circular',
    label: 'See other circular choices',
    description: 'Explore sharing, resale, or another way to keep it useful.',
  },
  {
    id: 'recycle',
    label: 'Recycle it',
    description: 'Find responsible end-of-life guidance when repair or reuse will not work.',
  },
];

export function GoalStep({ routes }: { routes: GoalStepRoutes }) {
  const navigate = useNavigate();
  const journey = useJourneyState();
  const [goal, setGoal] = useState<DecisionGoal | undefined>(journey.goal);
  const [showError, setShowError] = useState(false);

  const continueJourney = () => {
    if (!goal) {
      setShowError(true);
      return;
    }
    const next = updateJourneyState({ goal });
    void navigate({ to: routes.next, search: searchParamsFromJourney(next) });
  };

  return (
    <DecisionLayout
      currentStep={1}
      steps={DECISION_STEPS}
      mainClassName="decision-main--has-bar"
      onBack={() => void navigate({ to: '/' })}
    >
      <p className="decision-kicker">Start with what you need today</p>
      <h1 className="decision-title">What would you like to do?</h1>
      <p className="decision-intro">
        Repair is usually the best way to keep a useful product in use, but every goal remains
        available.
      </p>
      {showError && !goal && (
        <div className="decision-error-summary" role="alert">
          <strong>Choose one goal to continue.</strong>
        </div>
      )}
      <ChoiceCards
        ariaLabel="Choose your goal"
        choices={GOALS}
        value={goal}
        onChange={(value) => {
          const chosen = value as DecisionGoal;
          setGoal(chosen);
          setShowError(false);
          const next = updateJourneyState({ goal: chosen });
          void navigate({
            to: routes.self,
            search: searchParamsFromJourney(next),
            replace: true,
          });
        }}
      />
      {/* S10.4: the primary action lives in the sticky action bar (§11),
          not at the foot of the content — it stays visible without
          scrolling. The button is moved, not copied: there is one
          Continue, in the bar. */}
      <StickyActionBar ariaLabel="Continue">
        <button className="decision-button" type="button" onClick={continueJourney}>
          Continue
        </button>
      </StickyActionBar>
    </DecisionLayout>
  );
}
