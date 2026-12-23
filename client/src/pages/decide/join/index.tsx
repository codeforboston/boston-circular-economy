import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'

// Route definition for the Join (community) decision page.
export const Route = createFileRoute('/decide/join/')({
  component: JoinPage,
})

// Ways the user can get involved in the circular economy community.
const waysToJoin = [
  {
    value: 'learn',
    title: 'Learn a new skill',
    description: 'Build practical skills to repair, reuse, and reduce waste.',
  },
  {
    value: 'events',
    title: 'Attend an event',
    description: 'Find workshops, swaps, and other community events.',
  },
  {
    value: 'volunteer',
    title: 'Volunteer',
    description: 'Share your time and help local circular economy efforts.',
  },
  {
    value: 'connect',
    title: 'Connect with the community',
    description: 'Meet people and organizations working to reduce waste.',
  },
] as const

// Formats of opportunity the user can prefer.
const eventFormats = [
  { value: 'in-person', label: 'In-person activities.' },
  { value: 'online', label: 'Online activities.' },
  { value: 'either', label: 'Either is fine.' },
] as const

type Interest = (typeof waysToJoin)[number]['value']
type EventFormat = (typeof eventFormats)[number]['value']

// Collects community interests and forwards them to /search, plus an FAQ section.
function JoinPage() {
  const [interest, setInterest] = useState<Interest | ''>('')
  const [format, setFormat] = useState<EventFormat | ''>('')
  const [distance, setDistance] = useState('5')

  return (
    <main className="decision-page">
      <header className="city-header">
        <div className="city-utility">
          <span>Official website of the City of Boston</span>
          <a href="#top">Here’s how you know</a>
        </div>
        <div className="city-main">
          <button className="menu-button" type="button" aria-label="Open menu">
            <span />
            <span />
            <span />
          </button>
          <Link to="/" className="bos-logo" aria-label="Boston home">B</Link>
          <button className="language-button" type="button">🌐 Español</button>
          <button className="search-button" type="button" aria-label="Search">⌕</button>
        </div>
      </header>

      <section className="decision-panel reuse-panel">
        <div className="reuse-heading">
          <span className="back-link">
            <Link to="/decide">← Back</Link>
          </span>
          <h1>Join the community</h1>
        </div>
        <div className="title-rule" />

        <p className="decision-intro reuse-intro">
          Learn new skills, attend an event to reduce waste, or be part of this community.
          Find ways to get involved near you.
        </p>
        <div className="divider" />

        <form
          className="reuse-form"
          onSubmit={(event) => {
            event.preventDefault()
          }}
        >
          <fieldset>
            <legend>
              <span className="question-number">1.</span>
              How would you like to get involved? <em>*</em>
            </legend>
            <div className="reuse-choice-grid">
              {waysToJoin.map((way) => (
                <label
                  className={`reuse-choice ${interest === way.value ? 'selected' : ''}`}
                  key={way.value}
                >
                  <input
                    type="radio"
                    name="interest"
                    required
                    value={way.value}
                    checked={interest === way.value}
                    onChange={() => setInterest(way.value)}
                  />
                  <span className="radio-mark" />
                  <span>
                    <strong>{way.title}</strong>
                    <small>{way.description}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>
              <span className="question-number">2.</span>
              What kind of opportunity works for you? <em>*</em>
            </legend>
            {eventFormats.map(({ value, label }) => (
              <label className="radio-option" key={value}>
                <input
                  type="radio"
                  name="format"
                  required
                  value={value}
                  checked={format === value}
                  onChange={() => setFormat(value)}
                />
                <span className="radio-mark" />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>
              <span className="question-number">3.</span>
              How far are you willing to travel? <em>*</em>
            </legend>
            <label className="distance-control" htmlFor="distance">
              <span>Distance</span>
              <span className="distance-input">
                <input
                  id="distance"
                  type="number"
                  min="1"
                  max="100"
                  value={distance}
                  onChange={(event) => setDistance(event.target.value)}
                />
                <span>Miles</span>
              </span>
            </label>
          </fieldset>

          <div className="form-actions">
            <Link className="button button-outline" to="/decide">Back</Link>
            <Link
              className="button button-primary"
              to="/search"
              search={{ interest, format, distance }}
            >
              Find opportunities
            </Link>
          </div>
        </form>

        <section className="join-faq" aria-labelledby="join-faq-heading">
          <h2 id="join-faq-heading" className="section-heading">Frequently asked questions</h2>
          <div className="section-rule" />
          <details>
            <summary>What is the circular economy?</summary>
            <p>
              It is a way of making the most of resources by keeping products and
              materials in use and reducing waste.
            </p>
          </details>
          <details>
            <summary>Do I need experience to participate?</summary>
            <p>
              Many events and activities are open to beginners. Check with the
              event organizer for details.
            </p>
          </details>
          <details>
            <summary>How can I find upcoming events?</summary>
            <p>
              Choose the kind of opportunity you are interested in and search
              for local activities.
            </p>
          </details>
        </section>
      </section>

      <footer className="bos-footer">
        <div className="footer-logo"><span>B</span></div>
      </footer>
    </main>
  )
}
