import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'

// Maximum characters allowed for the free-text "Your item" input.
export const MAX_INPUT_LENGTH = 100

// Route definition for the main Decide landing page.
export const Route = createFileRoute('/decide/')({
  component: DecidePage,
})

// Landing page that lets the user describe an item and pick a service type
// (Repair, Reuse, Recycle, Join). Each choice links to its own decision page.
function DecidePage() {
  const [itemInput, setItemInput] = useState('')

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

      <section className="decision-panel">
        <h1 className="decision-title">Help you decide</h1>
        <p className="decision-intro">
          We help you decide to repair, reuse, and recycle your items.
        </p>
        <div className="title-rule" />

        <section className="decision-section" aria-labelledby="item-heading">
          <h2 id="item-heading" className="section-heading">Decision tool</h2>
          <div className="section-rule" />
          <label className="field-label" htmlFor="item-input">Your item</label>
          <input
            id="item-input"
            className="text-input"
            type="text"
            placeholder="Winter coat"
            maxLength={MAX_INPUT_LENGTH}
            value={itemInput}
            onChange={(e) => setItemInput(e.target.value)}
          />
        </section>

        <section className="decision-section" aria-labelledby="choose-heading">
          <h2 id="choose-heading" className="section-heading">You choose</h2>
          <div className="section-rule" />
          <p className="field-help">Select the service type you know you want.</p>
          <div className="choice-list">
            {/* Service-type cards; each is a TanStack Router Link to its page. */}
            <ChoiceCard
              title="Repair"
              description="Fix your items or learn skills. Find service providers."
              to="/decide/repair"
              search={{ item: itemInput.trim() }}
            />
            <ChoiceCard
              title="Reuse"
              description="Get, buy, or donate items. Find nearby locations."
              to="/decide/reuse"
              search={{ item: itemInput.trim() }}
            />
            <ChoiceCard
              title="Recycle"
              description="Can't repair or reuse? Find nearby recycling centers."
              to="/decide/recycle"
              search={{ item: itemInput.trim() }}
            />
            <ChoiceCard
              title="Join"
              description="Learn new skills, attend an event, or connect with the circular economy community."
              to="/decide/join"
            />
          </div>
        </section>

        <footer className="bos-footer">
          <div className="footer-logo"><span>B</span></div>
        </footer>
      </section>
    </main>
  )
}

// Props for a single service-type card rendered as a router Link.
type ChoiceCardProps = {
  title: string
  description: string
  to: '/decide' | '/decide/repair' | '/decide/reuse' | '/decide/recycle' | '/decide/join'
  search?: { item: string }
}

// Renders a clickable card that navigates to `to`, forwarding `search` params.
function ChoiceCard({ title, description, to, search }: ChoiceCardProps) {
  return (
    <Link
      className="choice-card"
      to={to}
      search={search}
      aria-label={`${title}: ${description}`}
    >
      <span className="choice-card-title">{title}</span>
      <span className="choice-card-description">{description}</span>
    </Link>
  )
}