import { useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ChoiceCards } from './ChoiceCards';
import { DecisionLayout } from './DecisionLayout';
import { StickyActionBar } from './StickyActionBar';
import { searchParamsFromJourney } from './journeySearchParams';
import {
  createRepairItem,
  updateJourneyState,
  useJourneyState,
  type ItemCondition,
  type ItemIntent,
  type RepairItem,
} from './journeyState';
import { DECISION_STEPS } from './steps';

/**
 * The items step ("What do you want help with?"), shared by the
 * five-step flow (`/decision/items`) and the #76 alias route
 * (`/decide/service-type`). This is where the item search term is
 * entered, so the alias route is where #76's "item search term in the
 * URL params" requirement lands: a type change syncs the term into the
 * URL (replace navigation), and the route hydrates it from the URL in
 * `beforeLoad`, so a shared alias link opens with the item pre-filled.
 *
 * S2.2 (#85) revised the alias mapping: the Figma decision-tool page's
 * two fields are the condition and intent radios, which the items step
 * did not show, so the alias route now also renders them above the item
 * editor, via the optional `serviceTypeFields` prop. The five-step
 * flow passes no such prop, so `/decision/items` is unchanged. The
 * state for the two fields is controlled by the top-level
 * `/decide/service-type` page component (#85), which owns the values
 * and passes them down with their change handlers; this step only
 * renders them. The fields are optional: Continue needs only an item
 * type, so an older shared link without the new params still flows
 * (S1.4's degrade-gracefully rule), and the pair does not override the
 * goal — see `serviceTypeSuggestion` in journeyState.ts.
 *
 * `self` is this route's own path, `next` is where Continue goes,
 * `back` is where Back goes, and `guardGoalTo` is where the step sends
 * a visitor with no goal yet. `guardCarriesSearch` keeps the original
 * `/decision/items` guard behaviour (a bare redirect, no params) while
 * the alias guard carries the journey params, matching the other
 * guarded steps' S1.4 pattern.
 */
export interface ItemsStepRoutes {
  self: '/decision/items' | '/decide/service-type' | '/decide/reuse' | '/decide/recycle';
  next: '/decision/recommendation' | '/decide/repair';
  back: '/decision/goal' | '/decide';
  guardGoalTo: '/decision/goal' | '/decide';
  guardCarriesSearch: boolean;
}

/** The #85 service-type fields, controlled by the top-level page. */
export interface ServiceTypeFields {
  condition?: ItemCondition;
  intent?: ItemIntent;
  onConditionChange: (value: ItemCondition) => void;
  onIntentChange: (value: ItemIntent) => void;
}

export interface ItemsStepProps {
  routes: ItemsStepRoutes;
  serviceTypeFields?: ServiceTypeFields;
  /**
   * #87 / S2.4: a one-line note naming the path this page starts
   * (reuse or recycle), shown above the item question so a visitor
   * who entered on an alias URL can see which journey they are on.
   * The five-step flow and `/decide/service-type` pass none.
   */
  leadIn?: string;
}

/**
 * The two #85 fields. Labels and option wording are provisional — #85
 * and the Figma inventory name the fields ("condition and intent
 * radios") but not their exact wording, and the Figma file is not
 * readable from here.
 */
const CONDITIONS = [
  { id: 'working', label: 'Still works', description: 'The item works, or mostly works.' },
  { id: 'broken', label: 'Broken or not working', description: 'The item does not work.' },
];

const INTENTS = [
  { id: 'keep', label: 'Keep using it', description: 'You want to keep the item in use.' },
  { id: 'pass-on', label: 'Pass it on', description: 'You want the item to go to someone else.' },
];

const ITEM_TYPES = [
  'Television',
  'Computer or phone',
  'Clothing or textiles',
  'Tool',
  'Shoes',
  'Other item',
];

export function ItemsStep({ routes, serviceTypeFields, leadIn }: ItemsStepProps) {
  const navigate = useNavigate();
  const journey = useJourneyState();
  const [items, setItems] = useState<RepairItem[]>(
    journey.items.length > 0 ? journey.items : [createRepairItem()],
  );
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (!journey.goal) {
      if (routes.guardCarriesSearch) {
        void navigate({
          to: routes.guardGoalTo,
          search: searchParamsFromJourney(journey),
          replace: true,
        });
      } else {
        void navigate({ to: routes.guardGoalTo, replace: true });
      }
    }
  }, [journey.goal, navigate, routes.guardGoalTo, routes.guardCarriesSearch, journey]);

  const updateItem = (id: string, patch: Partial<RepairItem>) => {
    const next = items.map((item) => (item.id === id ? { ...item, ...patch } : item));
    setItems(next);
    // Only an item-type change carries URL state; brand and model are
    // free text saved on Continue, and syncing them would rewrite the
    // URL on every keystroke.
    if (!('type' in patch)) return;
    const stored = updateJourneyState({ items: next });
    void navigate({
      to: routes.self,
      search: searchParamsFromJourney(stored),
      replace: true,
    });
  };

  const addItem = () => {
    const next = [...items, createRepairItem()];
    setItems(next);
    const stored = updateJourneyState({ items: next });
    void navigate({
      to: routes.self,
      search: searchParamsFromJourney(stored),
      replace: true,
    });
  };

  const removeItem = (id: string) => {
    const next = items.filter((candidate) => candidate.id !== id);
    setItems(next);
    const stored = updateJourneyState({ items: next });
    void navigate({
      to: routes.self,
      search: searchParamsFromJourney(stored),
      replace: true,
    });
  };

  const continueJourney = () => {
    if (items.length === 0 || items.some((item) => !item.type.trim())) {
      setShowError(true);
      return;
    }
    const next = updateJourneyState({ items });
    void navigate({ to: routes.next, search: searchParamsFromJourney(next) });
  };

  return (
    <DecisionLayout
      currentStep={2}
      steps={DECISION_STEPS}
      mainClassName="decision-main--has-bar"
      onBack={() =>
        void navigate({ to: routes.back, search: searchParamsFromJourney(journey) })
      }
    >
      <p className="decision-kicker">Item details</p>
      <h1 className="decision-title">What do you want help with?</h1>
      <p className="decision-intro">
        Add each item you need help with. Brand and model are optional.
      </p>
      {leadIn && <p className="decision-help">{leadIn}</p>}
      {showError && (
        <div className="decision-error-summary" role="alert">
          <strong>Choose an item type for every item.</strong>
        </div>
      )}
      {serviceTypeFields && (
        <div className="decision-service-type-fields">
          <p className="decision-field-label" id="service-type-condition-label">
            What condition is the item in?
          </p>
          <ChoiceCards
            ariaLabel="What condition is the item in?"
            choices={CONDITIONS}
            value={serviceTypeFields.condition}
            onChange={(value) =>
              serviceTypeFields.onConditionChange(value as ItemCondition)
            }
          />
          <p className="decision-field-label" id="service-type-intent-label">
            What do you want to do with it?
          </p>
          <ChoiceCards
            ariaLabel="What do you want to do with it?"
            choices={INTENTS}
            value={serviceTypeFields.intent}
            onChange={(value) => serviceTypeFields.onIntentChange(value as ItemIntent)}
          />
        </div>
      )}
      <div className="item-editor-list">
        {items.map((item, index) => (
          <fieldset className="item-editor" key={item.id}>
            <legend>Item {index + 1}</legend>
            <label>
              Item type <span aria-hidden="true">*</span>
              <select
                value={item.type}
                onChange={(event) => updateItem(item.id, { type: event.target.value })}
                aria-invalid={showError && !item.type}
              >
                <option value="">Choose an item</option>
                {ITEM_TYPES.map((type) => (
                  <option value={type} key={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <div className="item-editor__optional">
              <label>
                Brand <span>Optional</span>
                <input
                  value={item.brand}
                  maxLength={60}
                  onChange={(event) => updateItem(item.id, { brand: event.target.value })}
                />
              </label>
              <label>
                Model <span>Optional</span>
                <input
                  value={item.model}
                  maxLength={60}
                  onChange={(event) => updateItem(item.id, { model: event.target.value })}
                />
              </label>
            </div>
            {items.length > 1 && (
              <button
                className="decision-text-button"
                type="button"
                onClick={() => removeItem(item.id)}
              >
                Remove item {index + 1}
              </button>
            )}
          </fieldset>
        ))}
      </div>
      <button
        className="decision-button decision-button--secondary"
        type="button"
        onClick={addItem}
      >
        Add another item
      </button>
      {/* S10.4: the primary action lives in the sticky action bar (§11).
          "Add another item" stays in the content — it is a secondary
          action, and the bar holds one action only. */}
      <StickyActionBar ariaLabel="Continue">
        <button className="decision-button" type="button" onClick={continueJourney}>
          Continue
        </button>
      </StickyActionBar>
    </DecisionLayout>
  );
}
