import { createFileRoute } from '@tanstack/react-router';
import {
  GoalStep,
  hydrateJourneyFromSearch,
  parseDecisionSearchParams,
} from '../../decision';

export const Route = createFileRoute('/decision/goal')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
  },
  component: GoalPage,
});

function GoalPage() {
  return <GoalStep routes={{ self: '/decision/goal', next: '/decision/items' }} />;
}
