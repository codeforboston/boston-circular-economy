import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'

// Route definition for the Recycle decision page.
// Accepts the `item` query param forwarded from /decide.
export const Route = createFileRoute('/decide/recycle/')({
  validateSearch: (search: Record<string, unknown>) => ({
    item: typeof search.item === 'string' ? search.item : '',
  }),
  component: RecyclePage,
})

// Recycling methods the user can choose from (curbside, drop-off, special, take-back).
const recycleChoices = [
  {
    value: 'curbside',
    title: 'Use curbside recycling',
    description: 'Check whether the item can go in my regular recycling bin.',
  },
  {
    value: 'dropoff',
    title: 'Find a drop-off center',
    description: 'Locate a nearby recycling center or municipal facility.',
  },
  {
    value: 'special',
    title: 'Find special recycling',
    description: 'Search for handling of electronics, batteries, paint, or hazardous items.',
  },
  {
    value: 'takeback',
    title: 'Find a take-back program',
    description: 'Look for a manufacturer or retailer that accepts the item.',
  },
] as const

// Material categories the user can pick from.
const materials = [
  { value: 'mixed', label: 'I am not sure or it is made from several materials.' },
  { value: 'paper', label: 'Paper or cardboard.' },
  { value: 'plastic', label: 'Plastic or packaging.' },
  { value: 'metal', label: 'Metal or glass.' },
  { value: 'electronic', label: 'Electronic equipment or batteries.' },
  { value: 'hazardous', label: 'Paint, chemicals, or another hazardous material.' },
] as const

type RecycleChoice = (typeof recycleChoices)[number]['value']
type Material = (typeof materials)[number]['value']

// Collects recycling preferences and forwards them to /search as query params.
function RecyclePage() {
  const { item } = Route.useSearch()
  const [recycleChoice, setRecycleChoice] = useState<RecycleChoice | ''>('')
  const [material, setMaterial] = useState<Material | ''>('')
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
          <h1>Recycle services</h1>
        </div>
        <div className="title-rule" />

        <p className="item-summary">
          Your item: <strong>{item || 'Not specified'}</strong>
        </p>
        <p className="decision-intro reuse-intro">
          Based on what you selected, we recommend you <strong>recycle</strong> your item.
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
              How do you want to recycle it? <em>*</em>
            </legend>
            <div className="reuse-choice-grid">
              {recycleChoices.map((choice) => (
                <label
                  className={`reuse-choice ${recycleChoice === choice.value ? 'selected' : ''}`}
                  key={choice.value}
                >
                  <input
                    type="radio"
                    name="recycle-choice"
                    required
                    value={choice.value}
                    checked={recycleChoice === choice.value}
                    onChange={() => setRecycleChoice(choice.value)}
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
              What is the item made of? <em>*</em>
            </legend>
            {materials.map(({ value, label }) => (
              <label className="radio-option" key={value}>
                <input
                  type="radio"
                  name="material"
                  value={value}
                  checked={material === value}
                  onChange={() => setMaterial(value)}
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
              search={{ recycle: recycleChoice, material, distance, item }}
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
