import { useEffect, useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { DecisionLayout } from '../../decision';
import { getLocations } from '../../lib/api/locations';

/**
 * #87 alias route: `/decide/join` lists the ways to take part
 * (S5.3) — volunteer, host, offer a skill — and leads somewhere
 * real for each one, not a dead end.
 *
 * Join data check (iteration 26, Nov 20, 2026): the preview data
 * holds no join data at all. The services table lists five
 * activities only (donation_drop 55, donation_pick 31, resale_buy
 * 58, renting 3, repair_paid 151) — no volunteer, host, or skill
 * activity, no events table, zero registrations, and no location
 * name mentions volunteer, clinic, Fixit, host, skill, or repair
 * cafe. The Figma Fixit Clinic is design content only (S6.1, the
 * events source, is still to do), so no clinic is presented here
 * as a real event. The page therefore states the gap in plain
 * words for the three ways with no data, and gives the nearest
 * real action for each: browse the providers near you and contact
 * one to ask. The one way the data does support — donating an
 * item — is listed with a live count from the locations API and
 * links to the reuse path, which shows donation options.
 *
 * The count is fetched live (limit 1, meta.total only) so the
 * number stays true if the data changes; if the fetch fails the
 * row still reads true without a number and the links still work.
 * There is no goal in the journey here and this page starts no
 * flow of its own. No account is needed for any link on it.
 */
export const Route = createFileRoute('/decide/join')({
  component: JoinPage,
});

function JoinPage() {
  const navigate = useNavigate();
  const [donationCount, setDonationCount] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    void getLocations({ limit: 1, activity: 'donation_drop' })
      .then(({ meta }) => {
        if (live) setDonationCount(meta.total);
      })
      .catch(() => {
        // The count is a nicety, not the page: a failed fetch leaves
        // the row without a number and the links still work.
      });
    return () => {
      live = false;
    };
  }, []);

  return (
    <DecisionLayout onBack={() => void navigate({ to: '/decide' })}>
      <p className="decision-kicker">Take part</p>
      <h1 className="decision-title">Take part in the circular economy</h1>
      <p className="decision-intro">
        Taking part means finding a way to keep an item in use — repaired, passed on, or
        recycled — instead of throwing it away.
      </p>
      <p className="decision-intro">
        You do not need an account. The list below says what you can do today, and where
        the app has nothing listed yet it says so plainly instead of sending you to a
        dead end.
      </p>

      <section className="join-ways" aria-labelledby="join-ways-heading">
        <h2 id="join-ways-heading">Ways to take part</h2>
        <ul>
          <li>
            <h3>Volunteer your time</h3>
            <p>
              No volunteer roles are listed in the app yet. The app lists places, not
              people who need help.
            </p>
            <p>
              Nearest step: browse the providers near you and contact one to ask whether
              it takes volunteers.
            </p>
          </li>
          <li>
            <h3>Host a repair event</h3>
            <p>
              No hosting information is listed yet — no venues, dates, or host sign-up.
            </p>
            <p>
              Nearest step: browse the providers near you and contact one to ask whether
              it hosts repair events.
            </p>
          </li>
          <li>
            <h3>Offer a skill</h3>
            <p>No skill offers are listed yet.</p>
            <p>
              Nearest step: browse the providers near you and contact one to ask whether
              it needs your skill.
            </p>
          </li>
          <li>
            <h3>Donate an item you no longer need</h3>
            <p>
              {donationCount === null
                ? 'Donation drop-off points are listed in the app.'
                : `The app lists ${donationCount} donation drop-off points.`}
            </p>
            <p>
              <Link to="/decide/reuse" search={{ goal: 'reuse' }}>
                Find donation options
              </Link>
            </p>
          </li>
        </ul>
      </section>

      <div className="decision-actions">
        <Link className="decision-button" to="/decide">
          Start the decide flow
        </Link>
        <Link className="decision-button decision-button--secondary" to="/explore">
          Browse providers near you
        </Link>
      </div>
    </DecisionLayout>
  );
}
