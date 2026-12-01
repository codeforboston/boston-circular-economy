import { useState, type FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { createRegistration } from '../lib/api';
import './decision.css';

/**
 * A contact is a phone number or an email address. The check is deliberately
 * loose: a wrong rejection is worse than a loose acceptance here, since the
 * provider still confirms by phone. A phone needs at least 7 digits; an
 * email needs something before an @ and a dot after it.
 */
export function isPlausibleContact(value: string): boolean {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 7) return true;
  const at = trimmed.indexOf('@');
  if (at > 0) {
    const domain = trimmed.slice(at + 1);
    if (domain.includes('.') && domain.indexOf('.') > 0 && domain.indexOf('.') < domain.length - 1)
      return true;
  }
  return false;
}

export interface RegistrationErrors {
  name?: string;
  contact?: string;
}

/** Field errors for a registration form, in plain words. Nothing is recorded when any error is present. */
export function validateRegistrationInput(name: string, contact: string): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (name.trim().length === 0) {
    errors.name = 'Enter your name.';
  }
  if (contact.trim().length === 0) {
    errors.contact = 'Enter a phone number or an email address.';
  } else if (!isPlausibleContact(contact)) {
    errors.contact = 'Enter a phone number or an email address.';
  }
  return errors;
}

export interface RegistrationFormProps {
  locationId: number;
  providerName: string;
}

/**
 * Register interest with a provider: name + contact, the minimum the
 * provider needs. Submitting records a registration request on the server
 * and navigates to the confirmation page (S3.3), which reads the recorded
 * request back from the server — there is no inline confirmation any more,
 * so a reload or a shared link still shows what was recorded. A
 * registration is a request, not a live booking — the provider still
 * confirms by phone.
 */
export function RegistrationForm({ locationId, providerName }: RegistrationFormProps) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const fieldErrors = validateRegistrationInput(name, contact);
    setErrors(fieldErrors);
    setSubmitError('');
    if (Object.keys(fieldErrors).length > 0) return;
    setSubmitting(true);
    try {
      const registration = await createRegistration({
        location_id: locationId,
        name: name.trim(),
        contact: contact.trim(),
      });
      void navigate({
        to: '/confirmation',
        search: { registration: registration.id, location: locationId },
      });
    } catch {
      setSubmitError(
        'Your request could not be recorded. Check your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  const errorList = [
    ...(errors.name ? [errors.name] : []),
    ...(errors.contact ? [errors.contact] : []),
    ...(submitError ? [submitError] : []),
  ];

  return (
    <section className="registration-form" aria-labelledby="registration-heading">
      <h2 id="registration-heading">Register with this provider</h2>
      <p>
        Leave your name and a phone number or email address and we will record a registration
        request with {providerName}. The provider will confirm by phone &mdash; this is not a
        booking yet.
      </p>
      {errorList.length > 0 && (
        <div className="decision-error-summary" role="alert">
          <p>There is a problem with your registration:</p>
          <ul>
            {errorList.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      <form onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className="registration-fields">
          <label htmlFor="registration-name">
            Your name
            <input
              id="registration-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'registration-name-error' : undefined}
            />
          </label>
          {errors.name && (
            <p className="registration-field-error" id="registration-name-error">
              {errors.name}
            </p>
          )}
          <label htmlFor="registration-contact">
            Phone number or email address
            <input
              id="registration-contact"
              name="contact"
              type="text"
              autoComplete="tel"
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              aria-invalid={Boolean(errors.contact)}
              aria-describedby={errors.contact ? 'registration-contact-error' : undefined}
            />
          </label>
          {errors.contact && (
            <p className="registration-field-error" id="registration-contact-error">
              {errors.contact}
            </p>
          )}
        </div>
        <div className="decision-actions">
          <button className="decision-button" type="submit" disabled={submitting}>
            {submitting ? 'Recording…' : 'Register with this provider'}
          </button>
        </div>
      </form>
    </section>
  );
}
