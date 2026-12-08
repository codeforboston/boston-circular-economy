import { createFileRoute } from '@tanstack/react-router';
import {
  hydrateJourneyFromSearch,
  ItemsStep,
  parseDecisionSearchParams,
} from '../../decision';

export const Route = createFileRoute('/decision/items')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
  },
  component: ItemsPage,
});

function ItemsPage() {
  return (
    <ItemsStep
      routes={{
        self: '/decision/items',
        next: '/decision/recommendation',
        back: '/decision/goal',
        guardGoalTo: '/decision/goal',
        guardCarriesSearch: false,
      }}
    />
  );
}
