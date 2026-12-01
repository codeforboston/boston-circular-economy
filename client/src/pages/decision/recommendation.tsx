import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import {
  DecisionLayout,
  goalPresentation,
  goalRecommendation,
  hydrateJourneyFromSearch,
  parseDecisionSearchParams,
  searchParamsFromJourney,
  useJourneyState,
} from '../../decision';
import { DECISION_STEPS } from '../../decision/steps';

export const Route = createFileRoute('/decision/recommendation')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
  },
  component: RecommendationPage,
});

function RecommendationPage() {
  const navigate = useNavigate();
  const journey = useJourneyState();

  useEffect(() => {
    if (!journey.goal)
      void navigate({ to: '/decision/goal', search: searchParamsFromJourney(journey), replace: true });
    else if (journey.items.length === 0)
      void navigate({ to: '/decision/items', search: searchParamsFromJourney(journey), replace: true });
  }, [journey.goal, journey.items.length, navigate]);

  const itemNames = journey.items.map((item) => item.type).filter(Boolean);
  const presentation = goalPresentation(journey.goal);
  const recommendation = goalRecommendation(journey.goal);

  return (
    <DecisionLayout
      currentStep={3}
      steps={DECISION_STEPS}
      onBack={() =>
        void navigate({ to: '/decision/items', search: searchParamsFromJourney(journey) })
      }
    >
      <p className="decision-kicker">Your recommendation</p>
      <h1 className="decision-title">{recommendation.title}</h1>
      <p className="decision-intro">
        For {itemNames.join(' and ') || 'your item'}, {recommendation.intro}
      </p>
      <section className="recommendation-primary">
        <h2>Recommended next step</h2>
        <p>{recommendation.nextStep}</p>
      </section>
      <section className="recommendation-alternatives" aria-labelledby="alternatives-heading">
        <h2 id="alternatives-heading">Other choices remain available</h2>
        <ul>
          <li>
            <strong>Reuse or donate:</strong> appropriate when the item still works and someone else
            can use it.
          </li>
          <li>
            <strong>Other circular choices:</strong> resale, sharing, or parts recovery may keep
            value in use.
          </li>
          <li>
            <strong>Recycle:</strong> use a responsible electronics or material recycler when repair
            and reuse are not practical.
          </li>
        </ul>
      </section>
      <div className="decision-actions">
        <button
          className="decision-button"
          type="button"
          onClick={() =>
            void navigate({ to: '/decision/preferences', search: searchParamsFromJourney(journey) })
          }
        >
          Find {presentation.optionNoun} options
        </button>
        <button
          className="decision-text-button"
          type="button"
          onClick={() =>
            void navigate({ to: '/decision/goal', search: searchParamsFromJourney(journey) })
          }
        >
          Change my goal
        </button>
      </div>
    </DecisionLayout>
  );
}
