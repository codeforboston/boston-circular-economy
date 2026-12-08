import { useNavigate } from '@tanstack/react-router';
import { recycleCoverageRows, type RepairOption } from './optionAdapter';
import { updateJourneyState, useJourneyState } from './journeyState';

/**
 * The recycling coverage list (S5.2): what the preview data accepts
 * for recycling, and what it does not, for the items the visitor
 * chose — one row per item category, never hidden when empty.
 *
 * The data holds no recycling providers at all (no 'recycle'
 * activity in services, no recycling flag, no location name that
 * mentions recycling), so today every row reads "no recycling
 * providers in the preview data" and the section states the gap in
 * plain words instead of showing repair or reuse providers as
 * recycling results. The nearest real actions are the two buttons:
 * check the same items for repair or for reuse. Those buttons only
 * show while the count is zero; once recycling providers exist in
 * the data, the rows count them and the visitor already has results.
 *
 * Where the source does not say whether a place takes an item, the
 * page says "not confirmed — call first" rather than implying
 * acceptance. That rule is S5.4's acceptance, applied here now so
 * this story builds no result S5.4 will have to contradict; S5.4
 * still has to close per-category acceptance confirmation for
 * recycling results once providers exist.
 */
export function RecycleCoverage({ options }: { options: RepairOption[] }) {
  const journey = useJourneyState();
  const navigate = useNavigate();
  const rows = recycleCoverageRows(journey.items, options);
  const totalRecycle = options.filter((option) => option.activities.includes('recycle')).length;

  // The nearest real action: the same items, the same place, under
  // the other goal. The journey is complete, so /results loads the
  // new goal's options straight away.
  const checkGoal = (goal: 'repair' | 'reuse') => {
    updateJourneyState({ goal });
    void navigate({ to: '/results' });
  };

  return (
    <section className="recycle-coverage" aria-labelledby="recycle-coverage-heading">
      <h2 id="recycle-coverage-heading">Recycling in the preview data</h2>
      {totalRecycle === 0 ? (
        <>
          <p>
            What is accepted: nothing is confirmed. The preview data lists no recycling
            drop-off for any item, so no place here is confirmed to take your item for
            recycling.
          </p>
          <p>
            What is not accepted: the data does not say. No recycling provider is listed, so
            no item is confirmed accepted or refused — not confirmed, call first before you
            take an item anywhere for recycling.
          </p>
        </>
      ) : (
        <>
          <p>
            What is accepted: the places below take items for recycling. Each card says which
            items it is listed for.
          </p>
          <p>
            What is not accepted: the listing does not confirm your exact item. Contact the
            place to confirm before you travel — not confirmed, call first.
          </p>
        </>
      )}
      <ul>
        {rows.map((row) => (
          <li key={row.label}>
            {row.label} —{' '}
            {row.count === 0
              ? 'no recycling providers in the preview data'
              : `${row.count} ${row.count === 1 ? 'place' : 'places'} in these results`}
          </li>
        ))}
      </ul>
      {totalRecycle === 0 && (
        <div className="decision-actions">
          <button className="decision-button" type="button" onClick={() => checkGoal('repair')}>
            Check repair options
          </button>
          <button
            className="decision-button decision-button--secondary"
            type="button"
            onClick={() => checkGoal('reuse')}
          >
            Check reuse options
          </button>
        </div>
      )}
    </section>
  );
}
