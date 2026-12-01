import { createFileRoute } from '@tanstack/react-router';
import {
  hydrateJourneyFromSearch,
  ItemsStep,
  parseDecisionSearchParams,
  updateJourneyState,
} from '../../decision';

/**
 * #87 alias route: `/decide/reuse` starts the reuse journey — the
 * decide flow with the goal pre-set to reuse. It renders the items
 * step (the item question), the same shared component as
 * `/decision/items` and `/decide/service-type`, with the goal already
 * set, so a shared link opens with the reuse goal in place.
 *
 * The page defines the goal: `beforeLoad` hydrates from the URL and
 * then sets the goal to reuse whatever the stored journey or the link
 * said, so a bare `/decide/reuse` link, a link carrying another goal,
 * and a visitor with a stored repair journey all start reuse. The
 * items step syncs the goal into the URL on the first item change, so
 * the link a visitor copies from here names the goal.
 *
 * Continue leads to the recommendation step (`/decision/recommendation`,
 * which has no alias) and on through preferences and travel — the
 * five-step flow, minus the goal question this page has already
 * answered. The alias flow's repair page is not used here: it asks
 * "How do you want to repair it?", a repair-only question. The reuse
 * journey itself (results variants, reuse-specific steps) is S5.1 —
 * this story only opens its door. Back returns to `/decide`; Back from
 * the recommendation step returns to `/decision/items`, not here, which
 * is the cost of continuing down the five-step flow.
 */
export const Route = createFileRoute('/decide/reuse')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
    updateJourneyState({ goal: 'reuse' });
  },
  component: ReusePage,
});

function ReusePage() {
  return (
    <ItemsStep
      routes={{
        self: '/decide/reuse',
        next: '/decision/recommendation',
        back: '/decide',
        guardGoalTo: '/decide',
        guardCarriesSearch: true,
      }}
      leadIn="You are starting the reuse path: this finds donation, resale, and lending options for an item that still works."
    />
  );
}
