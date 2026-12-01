import { countOptionsByActivity, type RepairOption } from './optionAdapter';
import { REUSE_ACTIVITIES } from './resultRequestPlan';

/**
 * The reuse-ways list (S5.1): all eight ways a working item can find
 * its next use, with how many of the providers in these results offer
 * each one. A way with no providers is listed as "no providers in the
 * preview data", never hidden — four of the eight have none in the
 * data at all (resale_sell, borrowing, lending, refill), and the
 * item's category removes more (shoes has no reuse providers at all).
 * The counts come from the options shown, so they already reflect the
 * item filter and the 100-provider cap on the page.
 */
export function ReuseCoverage({ options }: { options: RepairOption[] }) {
  const counts = countOptionsByActivity(options);
  return (
    <section className="reuse-coverage" aria-labelledby="reuse-ways-heading">
      <h2 id="reuse-ways-heading">Reuse ways</h2>
      <p>
        What the preview data has for your item. A way with no providers is listed here, not hidden.
      </p>
      <ul>
        {REUSE_ACTIVITIES.map((entry) => {
          const count = counts.get(entry.activity) ?? 0;
          return (
            <li key={entry.activity}>
              {entry.userWords} —{' '}
              {count === 0
                ? 'no providers in the preview data'
                : `${count} ${count === 1 ? 'place' : 'places'} in these results`}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
