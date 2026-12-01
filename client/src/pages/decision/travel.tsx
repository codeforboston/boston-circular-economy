import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  ChoiceCards,
  DecisionLayout,
  StickyActionBar,
  hydrateJourneyFromSearch,
  isItemCategory,
  isValidLocationInput,
  itemCategory,
  parseDecisionSearchParams,
  searchParamsFromJourney,
  updateJourneyState,
  useJourneyState,
  type TravelMode,
} from '../../decision';
import { DECISION_STEPS } from '../../decision/steps';

export const Route = createFileRoute('/decision/travel')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
  },
  component: TravelPage,
});

const TRAVEL_MODES = [
  { id: 'walk', label: 'Walk', description: 'I prefer options reachable on foot.' },
  { id: 'transit', label: 'Public transit', description: 'I can use the MBTA.' },
  { id: 'bike', label: 'Bike', description: 'I can travel by bicycle.' },
  { id: 'drive', label: 'Drive', description: 'I can travel by car.' },
];

function TravelPage() {
  const navigate = useNavigate();
  const journey = useJourneyState();
  const [travelMode, setTravelMode] = useState<TravelMode | undefined>(journey.travelMode);
  const [locationInput, setLocationInput] = useState(journey.locationInput);
  const [willingDistance, setWillingDistance] = useState<number | undefined>(
    journey.willingDistance,
  );
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (!journey.goal)
      void navigate({ to: '/decision/goal', search: searchParamsFromJourney(journey), replace: true });
    else if (journey.items.length === 0)
      void navigate({ to: '/decision/items', search: searchParamsFromJourney(journey), replace: true });
    else if (!journey.priority)
      void navigate({
        to: '/decision/preferences',
        search: searchParamsFromJourney(journey),
        replace: true,
      });
  }, [journey.goal, journey.items.length, journey.priority, navigate]);

  // Keep the URL in step with the answers as they change (replace, so
  // the back button still walks the decide steps, not every keystroke).
  const syncTravel = (patch: {
    travelMode?: TravelMode;
    locationInput?: string;
    willingDistance?: number;
  }) => {
    const next = updateJourneyState(patch);
    void navigate({
      to: '/decision/travel',
      search: searchParamsFromJourney(next),
      replace: true,
    });
  };

  const locationIsValid = isValidLocationInput(locationInput);
  const continueJourney = () => {
    if (!travelMode || !locationIsValid || !willingDistance) {
      setShowError(true);
      return;
    }
    const zipcode = locationInput.trim();
    updateJourneyState({ travelMode, locationInput: zipcode, willingDistance });
    // The /search contract needs a five-digit ZIP. A city name has no
    // contract value yet, and goal recycle has no service-type in the #75
    // contract, so both keep the existing /results path for now.
    if (journey.goal !== 'recycle' && /^\d{5}$/.test(zipcode)) {
      // goal circular is the reuse family (provisional, S1.1).
      const serviceType = journey.goal === 'repair' ? 'repair' : 'reuse';
      const category = journey.items
        .map((item) => itemCategory(item.type))
        .find((value): value is string => value !== null && isItemCategory(value));
      void navigate({
        to: '/search',
        search:
          category === undefined
            ? { zipcode, radius: willingDistance, 'service-type': serviceType }
            : { zipcode, radius: willingDistance, category, 'service-type': serviceType },
      });
      return;
    }
    void navigate({ to: '/results' });
  };

  return (
    <DecisionLayout
      currentStep={5}
      steps={DECISION_STEPS}
      mainClassName="decision-main--has-bar"
      onBack={() =>
        void navigate({ to: '/decision/preferences', search: searchParamsFromJourney(journey) })
      }
    >
      <p className="decision-kicker">Travel preferences</p>
      <h1 className="decision-title">How far can you travel?</h1>
      <p className="decision-intro">
        These answers help present practical options. This preview does not calculate exact
        distance, so it will say when distance is unknown.
      </p>
      {showError && (
        <div className="decision-error-summary" role="alert">
          <strong>Check the fields below.</strong>
          <ul>
            {!travelMode && <li>Choose a travel mode.</li>}
            {!locationIsValid && <li>Enter a five-digit Boston ZIP code or a city name.</li>}
            {!willingDistance && <li>Choose a travel distance.</li>}
          </ul>
        </div>
      )}
      <section className="travel-section" aria-labelledby="travel-mode-heading">
        <h2 id="travel-mode-heading">Travel mode</h2>
        <ChoiceCards
          ariaLabel="Choose a travel mode"
          choices={TRAVEL_MODES}
          value={travelMode}
          onChange={(value) => {
            const chosen = value as TravelMode;
            setTravelMode(chosen);
            setShowError(false);
            syncTravel({ travelMode: chosen });
          }}
        />
      </section>
      <div className="travel-fields">
        <label>
          Boston ZIP code or city
          <input
            value={locationInput}
            onChange={(event) => {
              setLocationInput(event.target.value);
              syncTravel({ locationInput: event.target.value });
            }}
            aria-describedby="location-help"
            aria-invalid={showError && !locationIsValid}
            placeholder="For example, 02124 or Dorchester"
          />
        </label>
        <p id="location-help" className="decision-field-help">
          We ask only for a ZIP code or city—not your street address or precise device location.
          Your answer stays in this browser session.
        </p>
        <label>
          Willing distance
          <select
            value={willingDistance ?? ''}
            onChange={(event) => {
              const chosen = Number(event.target.value) || undefined;
              setWillingDistance(chosen);
              if (chosen !== undefined) syncTravel({ willingDistance: chosen });
            }}
            aria-invalid={showError && !willingDistance}
          >
            <option value="">Choose a distance</option>
            <option value="1">Up to 1 mile</option>
            <option value="3">Up to 3 miles</option>
            <option value="5">Up to 5 miles</option>
            <option value="10">Up to 10 miles</option>
            <option value="20">Up to 20 miles</option>
          </select>
        </label>
      </div>
      {/* S10.4: the primary action lives in the sticky action bar (§11),
          not at the foot of the content. Moved, not copied. */}
      <StickyActionBar ariaLabel="Show my options">
        <button className="decision-button" type="button" onClick={continueJourney}>
          Show my options
        </button>
      </StickyActionBar>
    </DecisionLayout>
  );
}
