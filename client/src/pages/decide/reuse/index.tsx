import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'

// Route definition for the Reuse decision page.
// Accepts the `item` query param forwarded from /decide.
export const Route = createFileRoute('/decide/reuse/')({
  validateSearch: (search: Record<string, unknown>) => ({
    item: typeof search.item === 'string' ? search.item : '',
  }),
  component: ReusePage,
})

// Reuse options the user can choose from (donate, sell, give away, buy secondhand).
const reuseChoices = [
  {
    value: 'donate',
    title: 'Donate it',
    description: 'Find a nonprofit or community organization that can use it.',
  },
  {
    value: 'sell',
    title: 'Sell or trade it',
    description: 'Connect with a local resale shop or exchange option.',
  },
  {
    value: 'give',
    title: 'Give it away',
    description: 'Pass it on to neighbors or a local sharing group.',
  },
  {
    value: 'shop',
    title: 'Buy secondhand',
    description: 'Look for thrift stores, consignment shops, or reuse centers.',
  },
] as const

// What matters most to the user when reusing an item.
const priorities = [
  { value: 'community', label: 'Helping someone in my community.' },
  { value: 'money', label: 'Saving money.' },
  { value: 'convenience', label: 'Convenience and availability.' },
] as const

type ReuseChoice = (typeof reuseChoices)[number]['value']
type Priority = (typeof priorities)[number]['value']

// Collects reuse preferences and forwards them to /search as query params.
function ReusePage() {
  const { item } = Route.useSearch()
  const [reuseChoice, setReuseChoice] = useState<ReuseChoice | ''>('')
  const [priority, setPriority] = useState<Priority | ''>('')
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
          <h1>Reuse services</h1>
        </div>
        <div className="title-rule" />

        <p className="item-summary">
          Your item: <strong>{item || 'Not specified'}</strong>
        </p>
        <p className="decision-intro reuse-intro">
          Based on what you selected, we recommend you <strong>reuse</strong> your item.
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
              How do you want to reuse it? <em>*</em>
            </legend>
            <div className="reuse-choice-grid">
              {reuseChoices.map((choice) => (
                <label
                  className={`reuse-choice ${reuseChoice === choice.value ? 'selected' : ''}`}
                  key={choice.value}
                >
                  <input
                    type="radio"
                    name="reuse-choice"
                    required
                    value={choice.value}
                    checked={reuseChoice === choice.value}
                    onChange={() => setReuseChoice(choice.value)}
                  />
                  <span className="radio-mark" />
                  <span>
                    <strong>{choice.title}</strong>
                    <small>{choice.description}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>
              <span className="question-number">2.</span>
              What matters most to you? <em>*</em>
            </legend>
            {priorities.map(({ value, label }) => (
              <label className="radio-option" key={value}>
                <input
                  type="radio"
                  name="priority"
                  required
                  value={value}
                  checked={priority === value}
                  onChange={() => setPriority(value)}
                />
                <span className="radio-mark" />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>
              <span className="question-number">3.</span>
              How far do you want to go? <em>*</em>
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
              search={{ reuse: reuseChoice, priority, distance, item }}
            >
              Search
            </Link>
          </div>
        </form>
      </section>

      <footer className="bos-footer">
        <div className="footer-logo"><span>B</span></div>
      </footer>
    </main>
  )
}
