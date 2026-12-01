import { createFileRoute } from '@tanstack/react-router';
import {
  hydrateJourneyFromSearch,
  ItemsStep,
  parseDecisionSearchParams,
  updateJourneyState,
} from '../../decision';

/**
 * #87 alias route: `/decide/recycle` starts the recycle journey — the
 * decide flow with the goal pre-set to recycle. It renders the items
 * step (the item question), the same shared component as
 * `/decision/items` and `/decide/service-type`, with the goal already
 * set, so a shared link opens with the recycle goal in place.
 *
 * The page defines the goal: `beforeLoad` hydrates from the URL and
 * then sets the goal to recycle whatever the stored journey or the link
 * said, so a bare `/decide/recycle` link, a link carrying another goal,
 * and a visitor with a stored repair journey all start recycle. The
 * items step syncs the goal into the URL on the first item change, so
 * the link a visitor copies from here names the goal.
 *
 * Continue leads to the recommendation step (`/decision/recommendation`,
 * which has no alias) and on through preferences and travel — the
 * five-step flow, minus the goal question this page has already
 * answered. The alias flow's repair page is not used here: it asks
 * "How do you want to repair it?", a repair-only question. Travel
 * sends a recycle journey to `/results`, not `/search`, because the
 * #75 contract has no recycle service-type (the S1.1 rule, unchanged).
 * S5.2 built the recycle results side: the preview data holds no
 * recycling providers, so `/results` states the gap in plain words
 * and offers repair or reuse for the same items. Back returns to
 * `/decide`; Back from the recommendation step returns to
 * `/decision/items`, not here, which is the cost of continuing down
 * the five-step flow.
 */
export const Route = createFileRoute('/decide/recycle')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
    updateJourneyState({ goal: 'recycle' });
  },
  component: RecyclePage,
});

function RecyclePage() {
  return (
    <ItemsStep
      routes={{
        self: '/decide/recycle',
        next: '/decision/recommendation',
        back: '/decide',
        guardGoalTo: '/decide',
        guardCarriesSearch: true,
      }}
      leadIn="You are starting the recycle path: this finds a responsible end-of-life option for an item that cannot be repaired or passed on. The preview data has no recycling drop-off yet, so the results page will say what is missing and offer the nearest next step."
    />
  );
}
