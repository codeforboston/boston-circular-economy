import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { StickyActionBar } from '../decision';
import { getLocation, submitFeedback, type FeedbackKind } from '../lib/api';
import './Feedback.css';

export const Route = createFileRoute('/feedback')({
  validateSearch: (search) => parseFeedbackSearchParams(search),
  component: FeedbackPage,
});

/**
 * The feedback page's search params. `kind` picks which form shows:
 * provider feedback names a listing, tool feedback names a page.
 * `location` is the listing id for provider feedback; `page` is the
 * page a tool report came from. The router coerces numeric-looking
 * values to numbers, so the id is `string | number` here.
 */
export interface FeedbackSearchParams {
  kind?: FeedbackKind;
  location?: string | number;
  page?: string;
}

export function parseFeedbackSearchParams(
  raw: Record<string, unknown>,
): FeedbackSearchParams {
  const kind = raw.kind === 'provider' || raw.kind === 'tool' ? raw.kind : undefined;
  const location =
    typeof raw.location === 'string' || (typeof raw.location === 'number' && Number.isInteger(raw.location))
      ? raw.location
      : undefined;
  const page = typeof raw.page === 'string' && raw.page.trim() !== '' ? raw.page : undefined;
  return { kind, location, page };
}

const PROVIDER_CATEGORIES = [
  { value: 'wrong-hours', label: 'The hours are wrong' },
  { value: 'wrong-address', label: 'The address is wrong' },
  { value: 'wrong-services', label: 'The services listed are wrong' },
  { value: 'closed', label: 'This place is closed' },
  { value: 'other', label: 'Something else is wrong' },
] as const;

const TOOL_CATEGORIES = [
  { value: 'page-not-working', label: 'A page does not work' },
  { value: 'hard-to-use', label: 'Something is hard to use' },
  { value: 'wrong-information', label: 'The information is wrong' },
  { value: 'other', label: 'Something else is wrong' },
] as const;

/** An email address needs something before an @ and a dot after it. */
export function looksLikeEmail(value: string): boolean {
  const at = value.indexOf('@');
  if (at <= 0) return false;
  const domain = value.slice(at + 1);
  return domain.includes('.') && domain.indexOf('.') > 0 && domain.indexOf('.') < domain.length - 1;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'load-error' }
  | { status: 'ready'; providerName: string };

/**
 * Feedback form (S7.2). Two kinds, one page: a report about a listing
 * (wrong hours, wrong address, a closed place) or a report about the
 * tool (a page that does not work, something hard to use). Feedback is
 * anonymous — no sign-in, no name — with an optional email address for
 * a reply. Nothing is sent anywhere: the report is stored on the
 * server for the admin data-quality queue (#89) to read later.
 *
 * Provider feedback carries the listing id; tool feedback carries the
 * page it came from, passed in the link that opened the form. A
 * provider report for a listing that does not exist shows the designed
 * error state instead of the form.
 */
function FeedbackPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const kind: FeedbackKind = search.kind ?? 'tool';
  const locationId =
    typeof search.location === 'number'
      ? search.location
      : search.location !== undefined
        ? Number(search.location)
        : undefined;
  const locationValid =
    kind === 'tool' || (locationId !== undefined && Number.isInteger(locationId) && locationId > 0);

  const [load, setLoad] = useState<LoadState>(
    kind === 'provider' ? { status: 'loading' } : { status: 'ready', providerName: '' },
  );
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  // Reference code from a failed request (S8.3), if the user has one:
  // the error states show it as "Reference: …" and the user can paste
  // it here. It is sent with the report and logged, not stored.
  const [requestId, setRequestId] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [sending, setSending] = useState(false);
  const [reportId, setReportId] = useState<number | null>(null);

  useEffect(() => {
    if (kind !== 'provider' || !locationValid || locationId === undefined) return;
    let cancelled = false;
    setLoad({ status: 'loading' });
    getLocation(locationId)
      .then((location) => {
        if (!cancelled) setLoad({ status: 'ready', providerName: location.name });
      })
      .catch(() => {
        if (!cancelled) setLoad({ status: 'load-error' });
      });
    return () => {
      cancelled = true;
    };
  }, [kind, locationId, locationValid]);

  const switchKind = (next: FeedbackKind) => {
    setCategory('');
    setCategoryError('');
    setMessageError('');
    setEmailError('');
    setSubmitError('');
    setReportId(null);
    void navigate({
      to: '/feedback',
      search: next === 'provider' ? { kind: next, location: search.location, page: search.page } : { kind: next, page: search.page },
    });
  };

  const resetForm = () => {
    setCategory('');
    setMessage('');
    setContactEmail('');
    setRequestId('');
    setCategoryError('');
    setMessageError('');
    setEmailError('');
    setSubmitError('');
    setReportId(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    let ok = true;
    if (!category) {
      setCategoryError('Choose what your feedback is about.');
      ok = false;
    } else {
      setCategoryError('');
    }
    if (!message.trim()) {
      setMessageError('Tell us what is wrong.');
      ok = false;
    } else if (message.trim().length > 2000) {
      setMessageError('Keep your message under 2,000 characters.');
      ok = false;
    } else {
      setMessageError('');
    }
    if (contactEmail.trim() !== '' && !looksLikeEmail(contactEmail.trim())) {
      setEmailError('Enter an email address, or leave the field blank.');
      ok = false;
    } else {
      setEmailError('');
    }
    if (!ok) return;
    if (kind === 'provider' && locationId === undefined) return;
    setSending(true);
    setSubmitError('');
    try {
      const record = await submitFeedback({
        kind,
        ...(kind === 'provider' ? { location_id: locationId } : {}),
        ...(kind === 'tool' && search.page ? { source_page: search.page } : {}),
        category,
        message: message.trim(),
        ...(contactEmail.trim() ? { contact_email: contactEmail.trim() } : {}),
        ...(requestId.trim() ? { request_id: requestId.trim() } : {}),
      });
      setReportId(record.id);
    } catch (err) {
      // fetchJSON throws the server's plain-words message (S8.3), so
      // show it when it is there, and fall back to a plain retry line
      // when it is not.
      const text = err instanceof Error ? err.message : '';
      setSubmitError(
        text !== '' && !text.startsWith('API ')
          ? text
          : 'We could not send your feedback. Try again.',
      );
    } finally {
      setSending(false);
    }
  };

  // Provider feedback with no usable listing id, or for a listing the
  // server does not have, is a designed error state, not a crash.
  if (kind === 'provider' && (!locationValid || load.status === 'load-error')) {
    return (
      <div className="feedback-page">
        <Link to="/explore" className="feedback-page__back">
          ← Back to Explore
        </Link>
        <p className="journey-eyebrow">Give feedback</p>
        <h1>We could not find that listing</h1>
        <p>The listing this report was about is missing or no longer listed.</p>
        <p>
          <Link to="/explore" className="feedback-page__link">
            Find the listing on Explore
          </Link>{' '}
          and report the problem from there, or{' '}
          <Link to="/feedback" search={{ kind: 'tool' }} className="feedback-page__link">
            report a problem with the tool
          </Link>{' '}
          instead.
        </p>
      </div>
    );
  }

  if (reportId !== null) {
    return (
      <div className="feedback-page">
        <div className="feedback-confirmation" role="status">
          <h1>Thanks — your feedback is in.</h1>
          <p>Your report number is #{reportId}.</p>
          <p>
            We read every report. We use reports to fix listings and improve the tool. We do not
            reply to reports.
          </p>
          <div className="feedback-confirmation__actions">
            <Link to="/explore" className="btn btn-primary">
              Back to Explore
            </Link>
            <button type="button" className="btn" onClick={resetForm}>
              Send another report
            </button>
          </div>
        </div>
      </div>
    );
  }

  const categories = kind === 'provider' ? PROVIDER_CATEGORIES : TOOL_CATEGORIES;
  const providerName = load.status === 'ready' ? load.providerName : '';

  return (
    <div className="feedback-page feedback-page--has-bar">
      <Link to="/explore" className="feedback-page__back">
        ← Back to Explore
      </Link>
      <p className="journey-eyebrow">Give feedback</p>
      <h1>{kind === 'provider' ? 'Report a problem with this listing' : 'Report a problem with the tool'}</h1>
      {kind === 'provider' && load.status === 'loading' && <p>Loading the listing…</p>}
      {kind === 'provider' && providerName && (
        <p className="feedback-page__context">
          Listing: <strong>{providerName}</strong>
        </p>
      )}
      {kind === 'tool' && search.page && (
        <p className="feedback-page__context">
          Page: <strong>{search.page}</strong>
        </p>
      )}
      <p>
        Tell us what is wrong. Feedback is anonymous — you do not need an account, and we do not
        ask for your name.
      </p>

      <div className="feedback-kind-switch" role="group" aria-label="What is your feedback about?">
        <button
          type="button"
          className={kind === 'provider' ? 'feedback-kind-switch__button feedback-kind-switch__button--active' : 'feedback-kind-switch__button'}
          aria-pressed={kind === 'provider'}
          onClick={() => switchKind('provider')}
        >
          About a listing
        </button>
        <button
          type="button"
          className={kind === 'tool' ? 'feedback-kind-switch__button feedback-kind-switch__button--active' : 'feedback-kind-switch__button'}
          aria-pressed={kind === 'tool'}
          onClick={() => switchKind('tool')}
        >
          About this tool
        </button>
      </div>
      {kind === 'provider' && !search.location && (
        <p className="feedback-page__hint" role="note">
          To report a listing, open the listing on Explore and use the “Report a problem with this
          listing” link there.
        </p>
      )}

      <form className="feedback-form" onSubmit={handleSubmit} noValidate>
        <div className="feedback-form__field">
          <label htmlFor="feedback-category">What is wrong?</label>
          <select
            id="feedback-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-invalid={categoryError !== ''}
            aria-describedby={categoryError ? 'feedback-category-error' : undefined}
            disabled={kind === 'provider' && !search.location}
          >
            <option value="">Choose one</option>
            {categories.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {categoryError && (
            <p className="feedback-form__error" id="feedback-category-error" role="alert">
              {categoryError}
            </p>
          )}
        </div>

        <div className="feedback-form__field">
          <label htmlFor="feedback-message">Tell us what is wrong</label>
          <textarea
            id="feedback-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={5}
            maxLength={2000}
            aria-invalid={messageError !== ''}
            aria-describedby={messageError ? 'feedback-message-error' : undefined}
            disabled={kind === 'provider' && !search.location}
          />
          {messageError && (
            <p className="feedback-form__error" id="feedback-message-error" role="alert">
              {messageError}
            </p>
          )}
        </div>

        <div className="feedback-form__field">
          <label htmlFor="feedback-email">Email address (optional)</label>
          <input
            id="feedback-email"
            type="email"
            value={contactEmail}
            onChange={(event) => setContactEmail(event.target.value)}
            placeholder="Only if you want a reply"
            aria-invalid={emailError !== ''}
            aria-describedby={emailError ? 'feedback-email-error' : 'feedback-email-hint'}
            disabled={kind === 'provider' && !search.location}
          />
          <p className="feedback-form__hint" id="feedback-email-hint">
            Leave this blank to stay anonymous. We only use this address to reply about your report.
          </p>
          {emailError && (
            <p className="feedback-form__error" id="feedback-email-error" role="alert">
              {emailError}
            </p>
          )}
        </div>

        <div className="feedback-form__field">
          <label htmlFor="feedback-reference">Reference code (optional)</label>
          <input
            id="feedback-reference"
            type="text"
            value={requestId}
            onChange={(event) => setRequestId(event.target.value)}
            placeholder="Shown when something goes wrong"
            autoComplete="off"
            disabled={kind === 'provider' && !search.location}
          />
          <p className="feedback-form__hint">
            If a page showed a reference code when something went wrong, paste it here. It helps
            us find the problem.
          </p>
        </div>

        {submitError && (
          <p className="feedback-form__error" role="alert">
            {submitError}
          </p>
        )}

        {/* S10.4: Send feedback lives in the sticky action bar (§11),
            inside this form so it still submits it. Moved, not copied.
            No reason strip: the button is disabled only while sending,
            which is transient, or when a provider report names no
            listing — which the hint above the form already explains. */}
        <StickyActionBar ariaLabel="Send feedback">
          <button
            type="submit"
            className="btn btn-primary feedback-form__submit"
            disabled={sending || (kind === 'provider' && !search.location)}
          >
            {sending ? 'Sending…' : 'Send feedback'}
          </button>
        </StickyActionBar>
      </form>
    </div>
  );
}
