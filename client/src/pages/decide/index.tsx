import { createFileRoute, Link } from '@tanstack/react-router';
import {
  GoalStep,
  hydrateJourneyFromSearch,
  parseDecisionSearchParams,
} from '../../decision';

/**
 * #76 alias route: `/decide` is the entry point into the decision
 * matrix, and renders the goal step — the service-type question
 * (repair, reuse, circular, recycle). Its Continue leads to the
 * service-type alias (`/decide/service-type`); the rest of the alias
 * flow stays on `/decide*` URLs until travel, which has no alias.
 *
 * S2.4 (#87) adds the decide link section below the goal step: router
 * links straight to the reuse, recycle, and join pages, and to the
 * repair page. The links sit below the goal choices and Continue, not
 * beside them — the goal choices stay the way in, and the links are
 * the explicit shortcut for a visitor who already knows which path
 * they want. Each path link carries its goal in the URL (`goal=reuse`,
 * `goal=recycle`, `goal=repair`), so it works from a fresh state with
 * nothing chosen yet; the repair page's guard would otherwise send a
 * visitor with no goal back here. The links carry only the goal, not
 * any answers picked on this page, because the goal state lives inside
 * the goal step, not this page component.
 */
export const Route = createFileRoute('/decide/')({
  validateSearch: (search) => parseDecisionSearchParams(search),
  beforeLoad: ({ search }) => {
    hydrateJourneyFromSearch(search);
  },
  component: DecidePage,
});

function DecidePage() {
  return (
    <>
      <GoalStep routes={{ self: '/decide', next: '/decide/service-type' }} />
      <section className="decision-links" aria-labelledby="decide-links-heading">
        <div className="decision-links__inner">
          <h2 id="decide-links-heading">Or go straight to a path</h2>
          <p>
            Already know what you want to do with the item? Start that path directly — you can
            still answer the rest of the questions on the way.
          </p>
          <ul>
            <li>
              <Link
                className="decision-link-card"
                to="/decide/reuse"
                search={{ goal: 'reuse' }}
              >
                <strong>Reuse it</strong>
                <span>Find donation and resale options for an item that still works.</span>
              </Link>
            </li>
            <li>
              <Link
                className="decision-link-card"
                to="/decide/recycle"
                search={{ goal: 'recycle' }}
              >
                <strong>Recycle it</strong>
                <span>Find a responsible end-of-life option for an item that cannot be used.</span>
              </Link>
            </li>
            <li>
              <Link
                className="decision-link-card"
                to="/decide/repair"
                search={{ goal: 'repair' }}
              >
                <strong>Repair it</strong>
                <span>Answer what matters most and how far you will travel.</span>
              </Link>
            </li>
            <li>
              <Link className="decision-link-card" to="/decide/join">
                <strong>Take part</strong>
                <span>What taking part in the circular economy means, and how to start.</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
