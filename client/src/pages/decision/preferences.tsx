import { createFileRoute } from '@tanstack/react-router';
import {
  hydrateJourneyFromSearch,
  parseDecisionSearchParams,
  PreferencesStep,
} from '../../decision';

export const Route = createFileRoute('/decision/preferences')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
  },
  component: PreferencesPage,
});

function PreferencesPage() {
  return (
    <PreferencesStep
      routes={{
        self: '/decision/preferences',
        next: '/decision/travel',
        back: '/decision/recommendation',
        guardGoalTo: '/decision/goal',
        guardItemsTo: '/decision/items',
      }}
    />
  );
}
