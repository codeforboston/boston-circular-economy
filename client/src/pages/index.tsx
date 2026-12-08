import { useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { resetJourneyState } from '../decision';
import BottomSheet from '../components/BottomSheet';
import './JourneyLanding.css';

export const Route = createFileRoute('/')({ component: Landing });

function Landing() {
  const navigate = useNavigate();
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);

  const startJourney = () => {
    resetJourneyState();
    void navigate({ to: '/decision/goal' });
  };

  return (
    <div className="journey-landing">
      <section className="journey-hero" aria-labelledby="journey-title">
        <div className="journey-hero__content">
          <p className="journey-eyebrow">City of Boston · Zero Waste Boston</p>
          <h1 id="journey-title">Get clear help repairing an item</h1>
          <p className="journey-hero__intro">
            Answer a few practical questions. We’ll show repair options first, plus reuse and
            recycling alternatives when they may help.
          </p>
          <button className="journey-hero__button" type="button" onClick={startJourney}>
            Find repair help
          </button>
          <p className="journey-hero__privacy">
            No sign-in. No account. Your answers stay in this browser session.
          </p>
        </div>
        <aside className="journey-hero__aside" aria-label="What you will need">
          <p className="journey-hero__aside-label">Before you start</p>
          <h2>You do not need every detail.</h2>
          <p>Knowing the item is enough. Brand and model are optional.</p>
        </aside>
      </section>

      {/* Decision 76: "How it works" and the FAQ are links, nothing about
          either is printed on the landing — not the sections, not a closed
          row, not a summary line. How it works opens a bottom sheet (panel
          pick); the FAQ is its own page at /faq. */}
      <nav className="journey-info-links" aria-label="About this tool">
        <button
          type="button"
          className="journey-info-link"
          onClick={() => setHowItWorksOpen(true)}
        >
          How it works
        </button>
        <Link to="/faq" className="journey-info-link">
          Questions
        </Link>
      </nav>

      {howItWorksOpen && (
        <BottomSheet title="How it works" onClose={() => setHowItWorksOpen(false)}>
          <div className="how-it-works-sheet">
            <h2>A short path to a useful next step</h2>
            <ol className="journey-steps">
              <li>
                <strong>Tell us what you have</strong>
                <span>Start with one item — a jacket, a television — and add more if you have them.</span>
              </li>
              <li>
                <strong>Choose repair, reuse, or recycle</strong>
                <span>Pick the goal that fits, then tell us what matters: free first, or as soon as possible.</span>
              </li>
              <li>
                <strong>See places near you</strong>
                <span>See free, paid, and cost-unknown places near your ZIP code, nearest first.</span>
              </li>
            </ol>
          </div>
        </BottomSheet>
      )}

      <section className="journey-principles" aria-label="Service principles">
        <article>
          <h2>Repair comes first</h2>
          <p>Keeping a product in use can avoid an unnecessary replacement.</p>
        </article>
        <article>
          <h2>Unknown means unknown</h2>
          <p>
            Preview listings never assume an item is accepted, a service is free, or a location is
            open.
          </p>
        </article>
        <article>
          <h2>Call before traveling</h2>
          <p>Provider details and verification dates are shown when the source includes them.</p>
        </article>
      </section>
    </div>
  );
}
