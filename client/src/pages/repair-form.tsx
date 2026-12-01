import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ChoiceCards, DecisionEmptyState, DecisionLayout, StickyActionBar, useJourneyState } from '../decision';
import { getLocation, listRegistrations } from '../lib/api';

export const Route = createFileRoute('/repair-form')({
  validateSearch: (search) => parseRepairFormSearchParams(search),
  component: RepairFormPage,
});

/**
 * The repair form's search params. It carries the same two ids as
 * /confirmation (S3.3), so the note can name the provider and a reload
 * keeps the form's context. The router coerces numeric-looking values
 * to numbers, so each id is `string | number` here (the S1.2 lesson).
 * The registration id is optional: without it the form still works,
 * with the name and contact fields starting blank.
 */
export interface RepairFormSearchParams {
  registration?: string | number;
  location?: string | number;
}

export function parseRepairFormSearchParams(
  raw: Record<string, unknown>,
): RepairFormSearchParams {
  const asId = (value: unknown): string | number | undefined =>
    typeof value === 'string' || (typeof value === 'number' && Number.isInteger(value))
      ? value
      : undefined;
  return {
    registration: asId(raw.registration),
    location: asId(raw.location),
  };
}

export type RepairFormCheck =
  | { valid: true; params: { registrationId?: number; locationId: number } }
  | { valid: false; problems: string[] };

/**
 * The provider id must be present and a positive whole number — without
 * it the note cannot name a provider. A registration id, when present,
 * must also be a positive whole number; when absent the form starts
 * with blank name and contact fields. A bad value is a problem, not a
 * crash — the page shows the designed error state instead.
 */
export function checkRepairFormParams(search: RepairFormSearchParams): RepairFormCheck {
  const problems: string[] = [];
  const toId = (value: string | number | undefined, label: string): number | null => {
    const id = typeof value === 'number' ? value : Number(value);
    if (value === undefined || !Number.isInteger(id) || id <= 0) {
      problems.push(`${label} is missing or not a valid number.`);
      return null;
    }
    return id;
  };
  const locationId = toId(search.location, 'Provider');
  let registrationId: number | undefined;
  let registrationBad = false;
  if (search.registration !== undefined) {
    const id = toId(search.registration, 'Registration');
    if (id !== null) registrationId = id;
    else registrationBad = true;
  }
  if (locationId === null || registrationBad) {
    return { valid: false, problems };
  }
  return { valid: true, params: { registrationId, locationId } };
}

export interface RepairNoteDetails {
  provider: string;
  item: string;
  problem: string;
  tried?: 'yes' | 'no';
  triedDetail?: string;
  brand?: string;
  model?: string;
  year?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

/**
 * The preview note, built client-side from the form answers. It is a
 * note to take along, not a record: nothing is sent to the server and
 * no endpoint exists for it, so the form works without an account and
 * without a submission. Optional answers appear only when given.
 */
export function buildRepairNote(details: RepairNoteDetails): string {
  const lines = [
    `Repair note — ${details.provider}`,
    `Item: ${details.item}`,
    `What is wrong: ${details.problem}`,
  ];
  if (details.tried === 'yes') {
    const tried = details.triedDetail?.trim();
    lines.push(tried ? `Tried to fix it before: Yes — ${tried}` : 'Tried to fix it before: Yes');
  } else if (details.tried === 'no') {
    lines.push('Tried to fix it before: No');
  }
  if (details.brand?.trim()) lines.push(`Brand: ${details.brand.trim()}`);
  if (details.model?.trim()) lines.push(`Model: ${details.model.trim()}`);
  if (details.year) lines.push(`Year bought: ${details.year}`);
  const name = `${details.firstName.trim()} ${details.lastName.trim()}`.trim();
  if (name) lines.push(`Name: ${name}`);
  if (details.email.trim()) lines.push(`Email: ${details.email.trim()}`);
  if (details.phone?.trim()) lines.push(`Phone: ${details.phone.trim()}`);
  lines.push('', `Bring this note with you to ${details.provider}.`);
  return lines.join('\n');
}

/** Split a registration name ("Denise Carter") into first and last names. */
export function splitRegistrationName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0] ?? '', lastName: parts.slice(1).join(' ') };
}

/** A registration contact is an email when it holds an @, otherwise a phone number. */
export function splitRegistrationContact(contact: string): { email: string; phone: string } {
  const trimmed = contact.trim();
  return trimmed.includes('@') ? { email: trimmed, phone: '' } : { email: '', phone: trimmed };
}

type FormStep = 1 | 2 | 3 | 'note';

type LoadState =
  | { status: 'loading' }
  | { status: 'load-error' }
  | { status: 'ready'; providerName: string; providerPhone?: string };

const STEP_LABELS = ['Your item', 'About you', 'Agreement'] as const;

function yearOptions(): string[] {
  const current = new Date().getFullYear();
  const years: string[] = [];
  for (let year = current; year >= 1950; year -= 1) years.push(String(year));
  years.push("I don't know");
  return years;
}

/**
 * Repair request / intake form (S3.4). Three short steps in the shape
 * the redesign specifies (page-redesigns.md §12, component-system.md
 * §14): 01 Your item, 02 About you, 03 Agreement — then a preview note
 * with Copy / Edit / Print (the ChatGPT R2 option in decision 61,
 * merged with the standing three-step form).
 *
 * This is distinct from ActivityLogForm, which logs a repair that
 * already happened (action chips, CO₂ saved, credits) from the explore
 * page and posts to the server. This form describes what needs fixing
 * before a visit, produces a note to take along, and sends nothing
 * anywhere. The two components stay separate.
 *
 * Pre-fill: the item, brand, and model come from the decide journey
 * (session state, no account); the name and contact come from the
 * registration named in the URL. The problem has no earlier source —
 * the decide flow never asks what is wrong — so it starts blank.
 * The waiver text is the redesign's plain-words placeholder; exact
 * legal wording still needs Dev / counsel (open question 5).
 */
function RepairFormPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const check = checkRepairFormParams(search);
  const journey = useJourneyState();
  const firstItem = journey.items[0];

  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [step, setStep] = useState<FormStep>(1);

  // Step 1 — Your item. Pre-filled from the journey where it has one.
  const [item, setItem] = useState(firstItem?.type ?? '');
  const [problem, setProblem] = useState('');
  const [tried, setTried] = useState<'' | 'yes' | 'no'>('');
  const [triedDetail, setTriedDetail] = useState('');
  const [brand, setBrand] = useState(firstItem?.brand ?? '');
  const [model, setModel] = useState(firstItem?.model ?? '');
  const [year, setYear] = useState('');

  // Step 2 — About you. Pre-filled from the registration once it loads.
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Step 3 — Agreement.
  const [waiver, setWaiver] = useState(false);
  const [photos, setPhotos] = useState(false);
  const [waiverError, setWaiverError] = useState(false);

  // The preview note.
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!check.valid) return;
    const { registrationId, locationId } = check.params;
    let cancelled = false;
    const load = async () => {
      try {
        const location = await getLocation(locationId);
        if (cancelled) return;
        if (registrationId !== undefined) {
          const registrations = await listRegistrations(locationId);
          if (cancelled) return;
          const registration = registrations.find((row) => row.id === registrationId);
          if (registration) {
            const names = splitRegistrationName(registration.name);
            const contact = splitRegistrationContact(registration.contact);
            setFirstName(names.firstName);
            setLastName(names.lastName);
            setEmail(contact.email);
            setPhone(contact.phone);
          }
          // A registration id that names no recorded row leaves the
          // name and contact fields blank instead of blocking the form.
        }
        setState({ status: 'ready', providerName: location.name, providerPhone: location.phone });
      } catch {
        if (!cancelled) setState({ status: 'load-error' });
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(search)]);

  const backToConfirmation = () =>
    check.valid
      ? void navigate({
          to: '/confirmation',
          search: {
            ...(check.params.registrationId !== undefined
              ? { registration: check.params.registrationId }
              : {}),
            location: check.params.locationId,
          },
        })
      : void navigate({ to: '/decision/goal' });

  const step1Ready = item.trim().length > 0 && problem.trim().length > 0;
  const step1Reason = !item.trim()
    ? 'Enter your item first.'
    : !problem.trim()
      ? 'Describe what is wrong with it first.'
      : '';
  const step2Ready =
    firstName.trim().length > 0 && lastName.trim().length > 0 && email.trim().length > 0;
  const step2Reason = !step2Ready ? 'Add your name and email first.' : '';

  const noteDetails = (): RepairNoteDetails => ({
    provider: state.status === 'ready' ? state.providerName : 'your provider',
    item: item.trim(),
    problem: problem.trim(),
    tried: tried === '' ? undefined : tried,
    triedDetail,
    brand,
    model,
    year: year === '' ? undefined : year,
    firstName,
    lastName,
    email,
    phone,
  });

  const noteText = buildRepairNote(noteDetails());

  async function copyNote() {
    try {
      await navigator.clipboard.writeText(noteText);
      setCopied(true);
    } catch {
      // Clipboard permission denied (or unavailable): fall back to a
      // selected textarea, which copies without the permission.
      const area = document.createElement('textarea');
      area.value = noteText;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } catch {
        setCopied(false);
      }
      document.body.removeChild(area);
    }
    window.setTimeout(() => setCopied(false), 3000);
  }

  if (!check.valid) {
    return (
      <DecisionLayout
        mainClassName="decision-main--wide"
        onBack={() => void navigate({ to: '/decision/goal' })}
        backLabel="Back to decide"
      >
        <p className="decision-kicker">Repair form</p>
        <h1 className="decision-title">Repair form</h1>
        <DecisionEmptyState title="We could not open this repair form">
          <p>
            This repair-form link does not name a provider. The link may be mistyped, or it may
            have been shared without the provider.
          </p>
          <ul>
            {check.problems.map((problemText) => (
              <li key={problemText}>{problemText}</li>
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
        onBack={backToConfirmation}
        backLabel="Back to confirmation"
      >
        <p className="decision-kicker">Repair form</p>
        <h1 className="decision-title">Repair form</h1>
        <div className="decision-loading" role="status">
          Loading your repair form…
        </div>
      </DecisionLayout>
    );
  }

  if (state.status === 'load-error') {
    return (
      <DecisionLayout
        mainClassName="decision-main--wide"
        onBack={backToConfirmation}
        backLabel="Back to confirmation"
      >
        <p className="decision-kicker">Repair form</p>
        <h1 className="decision-title">Repair form</h1>
        <DecisionEmptyState
          title="The repair form did not load"
          actionLabel="Try again"
          onAction={() => window.location.reload()}
        >
          <p>We could not load the provider right now. Your answers are not lost.</p>
          <div className="decision-actions decision-actions--centered">
            <button className="decision-button" type="button" onClick={backToConfirmation}>
              Back to confirmation
            </button>
          </div>
        </DecisionEmptyState>
      </DecisionLayout>
    );
  }

  const { providerName, providerPhone } = state;

  const onBack =
    step === 1
      ? backToConfirmation
      : step === 2
        ? () => setStep(1)
        : step === 3
          ? () => setStep(2)
          : () => setStep(3);
  const backLabel =
    step === 1 ? 'Back to confirmation' : step === 'note' ? 'Back to form' : 'Back';

  // S10.4: steps 1–3 carry the sticky action bar (§11), so the main
  // clears it (bar height + safe area + 16px). The note step is a done
  // screen — no bar, no clearance.
  return (
    <DecisionLayout
      mainClassName={step === 'note' ? 'decision-main--wide' : 'decision-main--wide decision-main--has-bar'}
      onBack={onBack}
      backLabel={backLabel}
    >
      <p className="decision-kicker">Repair form</p>
      {step === 'note' ? (
        <>
          <h1 className="decision-title">Your repair note</h1>
          <p>
            This note is for you to take along to {providerName}. It is not sent anywhere — it
            lives on this page only.
          </p>
          <section className="repair-note" aria-label="Your repair note">
            <pre>{noteText}</pre>
          </section>
          <div className="decision-actions repair-note-actions">
            <button className="decision-button" type="button" onClick={() => void copyNote()}>
              {copied ? 'Copied' : 'Copy note'}
            </button>
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={() => setStep(1)}
            >
              Edit
            </button>
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={() => window.print()}
            >
              Print
            </button>
          </div>
          <div className="decision-actions">
            <button
              className="decision-button decision-button--secondary"
              type="button"
              onClick={backToConfirmation}
            >
              Back to confirmation
            </button>
          </div>
        </>
      ) : (
        <>
          <h1 className="decision-title">
            {step === 1
              ? 'Tell us about your item'
              : step === 2
                ? 'A little about you'
                : 'One last step'}
          </h1>
          <p className="repair-progress" aria-label={`Repair form — Step ${step} of 3`}>
            Repair form — Step {step} of 3 — {STEP_LABELS[step - 1]}
          </p>
          <div
            className="repair-progress-bar"
            role="progressbar"
            aria-valuenow={step}
            aria-valuemin={1}
            aria-valuemax={3}
            aria-label="Repair form progress"
          >
            {[1, 2, 3].map((segment) => (
              <span
                key={segment}
                className={segment <= step ? 'repair-progress-segment--filled' : ''}
              />
            ))}
          </div>
          <p>
            For {providerName}
            {providerPhone ? ` — ${providerPhone}` : ''}. Fields marked * are required.
          </p>

          {step === 1 && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (step1Ready) setStep(2);
              }}
              noValidate
            >
              <div className="repair-form-fields">
                <label htmlFor="repair-item">
                  Item *
                  <input
                    id="repair-item"
                    name="item"
                    type="text"
                    autoComplete="off"
                    value={item}
                    onChange={(event) => setItem(event.target.value)}
                  />
                </label>
                <label htmlFor="repair-problem">
                  What is wrong with it? *
                  <textarea
                    id="repair-problem"
                    name="problem"
                    rows={4}
                    value={problem}
                    onChange={(event) => setProblem(event.target.value)}
                  />
                </label>
                <fieldset className="repair-tried">
                  <legend>Have you tried to fix it before?</legend>
                  <ChoiceCards
                    choices={[
                      { id: 'yes', label: 'Yes' },
                      { id: 'no', label: 'No' },
                    ]}
                    value={tried}
                    onChange={(value) => setTried(value === 'yes' ? 'yes' : value === 'no' ? 'no' : '')}
                    ariaLabel="Have you tried to fix it before?"
                  />
                </fieldset>
                {tried === 'yes' && (
                  <label htmlFor="repair-tried-detail">
                    What did you try?
                    <textarea
                      id="repair-tried-detail"
                      name="triedDetail"
                      rows={3}
                      value={triedDetail}
                      onChange={(event) => setTriedDetail(event.target.value)}
                    />
                  </label>
                )}
                <details className="repair-more">
                  <summary>More about your item (optional)</summary>
                  <label htmlFor="repair-brand">
                    Brand / make (optional)
                    <input
                      id="repair-brand"
                      name="brand"
                      type="text"
                      autoComplete="off"
                      placeholder="Example: Levi's"
                      value={brand}
                      onChange={(event) => setBrand(event.target.value)}
                    />
                  </label>
                  <label htmlFor="repair-model">
                    Model (optional)
                    <input
                      id="repair-model"
                      name="model"
                      type="text"
                      autoComplete="off"
                      value={model}
                      onChange={(event) => setModel(event.target.value)}
                    />
                  </label>
                  <label htmlFor="repair-year">
                    Year you bought it (optional)
                    <select
                      id="repair-year"
                      name="year"
                      value={year}
                      onChange={(event) => setYear(event.target.value)}
                    >
                      <option value="">Choose a year</option>
                      {yearOptions().map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                </details>
              </div>
              {/* S10.4: Next lives in the sticky action bar (§11), inside
                  this form so it still submits it. The disabled reason
                  is the bar's strip above the button, not a line in the
                  content. Moved, not copied. */}
              <StickyActionBar ariaLabel="Next" disabledReason={step1Ready ? undefined : step1Reason}>
                <button className="decision-button" type="submit" disabled={!step1Ready}>
                  Next
                </button>
              </StickyActionBar>
            </form>
          )}

          {step === 2 && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (step2Ready) setStep(3);
              }}
              noValidate
            >
              <div className="repair-form-fields">
                <label htmlFor="repair-first-name">
                  First name *
                  <input
                    id="repair-first-name"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                  />
                </label>
                <label htmlFor="repair-last-name">
                  Last name *
                  <input
                    id="repair-last-name"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                  />
                </label>
                <label htmlFor="repair-email">
                  Email *
                  <input
                    id="repair-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                <label htmlFor="repair-phone">
                  Phone (optional)
                  <input
                    id="repair-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </label>
              </div>
              <p>We use this only for your repair. We do not share it.</p>
              {/* S10.4: Next lives in the sticky action bar (§11), inside
                  this form so it still submits it. The disabled reason
                  is the bar's strip above the button. */}
              <StickyActionBar ariaLabel="Next" disabledReason={step2Ready ? undefined : step2Reason}>
                <button className="decision-button" type="submit" disabled={!step2Ready}>
                  Next
                </button>
              </StickyActionBar>
            </form>
          )}

          {step === 3 && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!waiver) {
                  setWaiverError(true);
                  // §11: tapping SUBMIT with the waiver unticked shows
                  // the checkbox error and scrolls to the checkbox — the
                  // bar never hides a submit error.
                  const box = document.getElementById('repair-waiver');
                  box?.scrollIntoView({ block: 'center' });
                  box?.focus({ preventScroll: true });
                  return;
                }
                setWaiverError(false);
                setStep('note');
              }}
              noValidate
            >
              <p>
                Fixit Clinic volunteers help you fix your item. You stay with your item. The
                clinic is not responsible for items that cannot be fixed or that break further
                during repair.
              </p>
              <label
                className={`repair-checkbox${waiverError ? ' repair-checkbox--error' : ''}`}
                htmlFor="repair-waiver"
              >
                <input
                  id="repair-waiver"
                  name="waiver"
                  type="checkbox"
                  checked={waiver}
                  onChange={(event) => {
                    setWaiver(event.target.checked);
                    if (event.target.checked) setWaiverError(false);
                  }}
                />
                I understand the waiver above. *
              </label>
              {waiverError && (
                <p className="registration-field-error" role="alert">
                  Tick this box to continue.
                </p>
              )}
              <p>
                Photos may be taken at the clinic. Tick the box below only if you agree to be in
                photos.
              </p>
              <label className="repair-checkbox" htmlFor="repair-photos">
                <input
                  id="repair-photos"
                  name="photos"
                  type="checkbox"
                  checked={photos}
                  onChange={(event) => setPhotos(event.target.checked)}
                />
                I agree to be in photos at the clinic.
              </label>
              {/* S10.4: SUBMIT lives in the sticky action bar (§11), inside
                  this form so it still submits it. It stays enabled, per
                  the disabled rule — the waiver error shows on tap. */}
              <StickyActionBar ariaLabel="Submit repair form">
                <button className="decision-button" type="submit">
                  Submit repair form
                </button>
              </StickyActionBar>
              <div className="decision-actions">
                <button
                  className="decision-button decision-button--secondary"
                  type="button"
                  onClick={backToConfirmation}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </DecisionLayout>
  );
}
