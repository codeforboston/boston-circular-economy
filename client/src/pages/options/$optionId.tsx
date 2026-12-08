import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  adaptRepairOptions,
  DecisionEmptyState,
  DecisionLayout,
  firstIncompleteRoute,
  goalPresentation,
  OptionDetail,
  RegistrationForm,
  StickyActionBar,
  useJourneyState,
  type RepairOption,
} from '../../decision';
import { getLocation } from '../../lib/api';

export const Route = createFileRoute('/options/$optionId')({ component: OptionPage });

function OptionPage() {
  const { optionId } = Route.useParams();
  const navigate = useNavigate();
  const journey = useJourneyState();
  const [option, setOption] = useState<RepairOption | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const presentation = goalPresentation(journey.goal);
  const optionMatch = /^location-(\d+)$/.exec(optionId);
  const locationId = optionMatch ? Number(optionMatch[1]) : null;

  useEffect(() => {
    const incompleteRoute = firstIncompleteRoute(journey);
    if (incompleteRoute) {
      void navigate({ to: incompleteRoute, replace: true });
      return;
    }

    if (locationId === null) return;

    let cancelled = false;
    getLocation(locationId)
      .then((location) => {
        if (cancelled) return;
        const adapted = adaptRepairOptions([location], journey)[0];
        if (adapted) setOption(adapted);
        else setError('This listing no longer matches the selected items.');
      })
      .catch(() => {
        if (!cancelled) setError('This preview listing could not be loaded.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [journey, locationId, navigate]);

  if (locationId === null) {
    return (
      <DecisionLayout onBack={() => void navigate({ to: '/results' })}>
        <DecisionEmptyState
          title="Option details are unavailable"
          actionLabel="Return to results"
          onAction={() => void navigate({ to: '/results' })}
        >
          <p>This option link is not valid.</p>
        </DecisionEmptyState>
      </DecisionLayout>
    );
  }

  if (loading) {
    return (
      <DecisionLayout onBack={() => void navigate({ to: '/results' })}>
        <div className="decision-loading" role="status">
          Loading provider details…
        </div>
      </DecisionLayout>
    );
  }

  if (!option || error) {
    return (
      <DecisionLayout onBack={() => void navigate({ to: '/results' })}>
        <DecisionEmptyState
          title="Option details are unavailable"
          actionLabel="Return to results"
          onAction={() => void navigate({ to: '/results' })}
        >
          <p>{error || 'We could not find this option.'}</p>
        </DecisionEmptyState>
      </DecisionLayout>
    );
  }

  const costLabel =
    option.costGroup === 'free'
      ? 'Listed as free'
      : option.costGroup === 'paid'
        ? 'Paid service; ask for an estimate'
        : 'Cost not provided';

  // S10.4: the bar holds the one outbound action (§11: CALL on provider
  // detail). A listing with no phone offers its website there instead;
  // one with neither offers directions. The action left in the bar is
  // the only one that moves — the rest stay in the content below.
  const directionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(option.address)}`;
  const barAction = option.phone
    ? { href: `tel:${option.phone}`, label: 'Call provider', external: false }
    : option.website
      ? { href: option.website, label: 'Visit website', external: true }
      : { href: directionsHref, label: 'Get directions', external: true };

  return (
    <DecisionLayout
      mainClassName="decision-main--wide decision-main--has-bar"
      onBack={() => void navigate({ to: '/results' })}
      backLabel="Back to results"
    >
      <div className="preview-notice" role="note">
        <strong>Preview listing:</strong> Contact the provider to verify every detail before making
        a trip.
      </div>
      <OptionDetail
        name={option.name}
        type={`${option.optionType} · ${costLabel}`}
        address={option.address}
        summary={option.acceptedItems}
        facts={[
          { label: 'Cost', value: costLabel },
          { label: 'Distance', value: option.distance },
          { label: 'Hours or timing', value: option.timing },
          { label: 'Source', value: option.source },
          { label: 'Last verified', value: option.lastVerified },
        ]}
      >
        <section className="option-actions" aria-labelledby="contact-heading">
          <h2 id="contact-heading">Contact and directions</h2>
          <p>
            Confirm that this provider can help with your exact item, then ask about cost, timing,
            item condition requirements, and any appointment or registration requirement.
          </p>
          {/* The bar holds CALL (or the website, or directions when the
              listing has neither) — the action that moved is not repeated
              here. */}
          <div className="decision-actions">
            {option.website && barAction.label !== 'Visit website' && (
              <a
                className="decision-button decision-button--secondary"
                href={option.website}
                target="_blank"
                rel="noreferrer"
              >
                Visit website
              </a>
            )}
            {barAction.label !== 'Get directions' && (
              <a
                className="decision-button decision-button--secondary"
                href={directionsHref}
                target="_blank"
                rel="noreferrer"
              >
                Get directions
              </a>
            )}
          </div>
          {!option.phone && !option.website && (
            <p className="detail-unknown">
              Phone and website are not included in this preview listing. Use directions to identify
              the location, or return to the results for another option.
            </p>
          )}
        </section>
        <RegistrationForm locationId={locationId} providerName={option.name} />
        <section aria-labelledby="services-heading">
          <h2 id="services-heading">Services and accepted items</h2>
          <p>{option.acceptedItems}</p>
          <p className="detail-unknown">
            The data does not confirm brand, model, condition, parts, or appointment availability.
          </p>
        </section>
        <section aria-labelledby="alternatives-detail-heading">
          <h2 id="alternatives-detail-heading">If this option cannot help</h2>
          <p>
            Return to the results for another {presentation.optionNoun} provider or choose a
            different goal. Repair, reuse, other circular choices, and responsible recycling remain
            available.
          </p>
          <button
            className="decision-text-button"
            type="button"
            onClick={() => void navigate({ to: '/decision/goal' })}
          >
            Choose a different goal
          </button>
        </section>
      </OptionDetail>
      {/* S10.4: the bar is the last child of the layout, so tab order
          reaches it last — after the contact actions and the
          registration form. One action only, moved, not copied. */}
      <StickyActionBar ariaLabel={barAction.label}>
        <a
          className="decision-button"
          href={barAction.href}
          {...(barAction.external ? { target: '_blank', rel: 'noreferrer' } : {})}
        >
          {barAction.label}
        </a>
      </StickyActionBar>
    </DecisionLayout>
  );
}
