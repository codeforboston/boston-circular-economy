import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { DecisionEmptyState, DecisionLayout } from '../decision';
import { getLocation, listRegistrations, type Registration } from '../lib/api';

export const Route = createFileRoute('/confirmation')({
  validateSearch: (search) => parseConfirmationSearchParams(search),
  component: ConfirmationPage,
});

/**
 * The confirmation page's search params. Both ids are carried in the URL
 * (S1.4's URL-carried-state pattern), so a reload or a shared link shows
 * the same registration. The router coerces numeric-looking values to
 * numbers, so each id is `string | number` here (the S1.2 lesson).
 */
export interface ConfirmationSearchParams {
  registration?: string | number;
  location?: string | number;
}

export function parseConfirmationSearchParams(
  raw: Record<string, unknown>,
): ConfirmationSearchParams {
  const asId = (value: unknown): string | number | undefined =>
    typeof value === 'string' || (typeof value === 'number' && Number.isInteger(value))
      ? value
      : undefined;
  return {
    registration: asId(raw.registration),
    location: asId(raw.location),
  };
}

export type ConfirmationCheck =
  | { valid: true; params: { registrationId: number; locationId: number } }
  | { valid: false; problems: string[] };

/**
 * Both ids must be present and positive whole numbers. A missing or
 * non-numeric id is a problem, not a crash — the page shows the designed
 * error state instead.
 */
export function checkConfirmationParams(search: ConfirmationSearchParams): ConfirmationCheck {
  const problems: string[] = [];
  const toId = (value: string | number | undefined, label: string): number | null => {
    const id = typeof value === 'number' ? value : Number(value);
    if (value === undefined || !Number.isInteger(id) || id <= 0) {
      problems.push(`${label} is missing or not a valid number.`);
      return null;
    }
    return id;
  };
  const registrationId = toId(search.registration, 'Registration');
  const locationId = toId(search.location, 'Provider');
  if (registrationId === null || locationId === null) {
    return { valid: false, problems };
  }
  return { valid: true, params: { registrationId, locationId } };
}

type LoadState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'load-error' }
  | { status: 'found'; registration: Registration; providerName: string; providerPhone?: string };

/**
 * Confirmation after registering with a provider (S3.3). The registration
 * is read back from the existing list endpoint — `GET /registrations?
 * location_id=` — and matched by id, so the page survives a reload and a
 * shared link. It never auto-dismisses: it stays until the person
 * navigates away. A registration is a request recorded in the sandbox,
 * not a live booking — the provider still confirms by phone.
 */
function ConfirmationPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const check = checkConfirmationParams(search);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    if (!check.valid) return;
    const { registrationId, locationId } = check.params;
    let cancelled = false;
    listRegistrations(locationId)
      .then((registrations) => {
        if (cancelled) return null;
        const registration = registrations.find((row) => row.id === registrationId);
        if (!registration) {
          setState({ status: 'not-found' });
          return null;
        }
        return getLocation(locationId).then((location) => {
          if (cancelled) return;
          setState({
            status: 'found',
            registration,
            providerName: location.name,
            providerPhone: location.phone,
          });
        });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'load-error' });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(search)]);

  const backToProvider = () =>
    check.valid
      ? void navigate({
          to: '/options/$optionId',
          params: { optionId: `location-${check.params.locationId}` },
        })
      : void navigate({ to: '/decision/goal' });

  if (!check.valid) {
    return (
      <DecisionLayout
        mainClassName="decision-main--wide"
        onBack={() => void navigate({ to: '/decision/goal' })}
        backLabel="Back to decide"
      >
        <p className="decision-kicker">Registration</p>
        <h1 className="decision-title">Registration received</h1>
        <DecisionEmptyState title="We could not find this registration">
          <p>
            This confirmation link does not name a registration we have recorded. The link may be
            mistyped, or the registration may have been recorded for a different provider.
          </p>
          <ul>
            {check.problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
          <div className="decision-actions decision-actions--centered">
            <button
              className="decision-button"
              type="button"
              onClick={() => void navigate({ to: '/decision/goal' })}
            >
              Back to decide
            </button>
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={() => void navigate({ to: '/' })}
            >
              Start over
            </button>
          </div>
        </DecisionEmptyState>
      </DecisionLayout>
    );
  }

  if (state.status === 'loading') {
    return (
      <DecisionLayout
        mainClassName="decision-main--wide"
        onBack={backToProvider}
        backLabel="Back to provider"
      >
        <p className="decision-kicker">Registration</p>
        <h1 className="decision-title">Registration received</h1>
        <div className="decision-loading" role="status">
          Loading your registration…
        </div>
      </DecisionLayout>
    );
  }

  if (state.status === 'not-found') {
    return (
      <DecisionLayout
        mainClassName="decision-main--wide"
        onBack={backToProvider}
        backLabel="Back to provider"
      >
        <p className="decision-kicker">Registration</p>
        <h1 className="decision-title">Registration received</h1>
        <DecisionEmptyState title="We could not find this registration">
          <p>
            No registration with this number is recorded for this provider. The link may be old,
            or the registration may have been recorded for a different provider.
          </p>
          <div className="decision-actions decision-actions--centered">
            <button className="decision-button" type="button" onClick={backToProvider}>
              Back to provider
            </button>
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={() => void navigate({ to: '/decision/goal' })}
            >
              Back to decide
            </button>
          </div>
        </DecisionEmptyState>
      </DecisionLayout>
    );
  }

  if (state.status === 'load-error') {
    return (
      <DecisionLayout
        mainClassName="decision-main--wide"
        onBack={backToProvider}
        backLabel="Back to provider"
      >
        <p className="decision-kicker">Registration</p>
        <h1 className="decision-title">Registration received</h1>
        <DecisionEmptyState
          title="The confirmation did not load"
          actionLabel="Try again"
          onAction={() => window.location.reload()}
        >
          <p>We could not load the registration right now. Your request is still recorded.</p>
          <div className="decision-actions decision-actions--centered">
            <button className="decision-button" type="button" onClick={backToProvider}>
              Back to provider
            </button>
          </div>
        </DecisionEmptyState>
      </DecisionLayout>
    );
  }

  const { registration, providerName, providerPhone } = state;

  return (
    <DecisionLayout
      mainClassName="decision-main--wide"
      onBack={backToProvider}
      backLabel="Back to provider"
    >
      <p className="decision-kicker">Registration</p>
      <h1 className="decision-title">Registration received</h1>
      <section
        className="registration-confirmation"
        aria-labelledby="registration-done-heading"
        role="status"
      >
        <h2 id="registration-done-heading">Request recorded</h2>
        <p>
          We&rsquo;ve recorded your request with {providerName}. The provider will confirm by
          phone &mdash; this is not a booking yet.
        </p>
        <dl className="registration-record">
          <div>
            <dt>Name</dt>
            <dd>{registration.name}</dd>
          </div>
          <div>
            <dt>Contact</dt>
            <dd>{registration.contact}</dd>
          </div>
          <div>
            <dt>Provider</dt>
            <dd>{providerName}</dd>
          </div>
        </dl>
      </section>
      <section aria-labelledby="what-happens-next-heading">
        <h2 id="what-happens-next-heading">What happens next</h2>
        <p>
          Wait for the provider&rsquo;s call before travelling. If you do not hear back, call the
          provider directly.
        </p>
        {providerPhone && <p>The provider&rsquo;s phone number is {providerPhone}.</p>}
      </section>
      <div className="decision-actions">
        <button
          className="decision-button"
          type="button"
          onClick={() =>
            void navigate({
              to: '/repair-form',
              search: { registration: registration.id, location: check.params.locationId },
            })
          }
        >
          View repair form
        </button>
      </div>
      <div className="decision-actions">
        <button
          className="decision-button decision-button--secondary"
          type="button"
          onClick={backToProvider}
        >
          Back to provider
        </button>
      </div>
      <div className="decision-actions">
        <button
          className="decision-button decision-button--secondary"
          type="button"
          onClick={() => void navigate({ to: '/results' })}
        >
          Back to results
        </button>
        <button
          className="decision-button decision-button--secondary"
          type="button"
          onClick={() => void navigate({ to: '/' })}
        >
          Start over
        </button>
      </div>
    </DecisionLayout>
  );
}
