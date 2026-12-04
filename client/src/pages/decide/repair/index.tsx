import { createFileRoute } from '@tanstack/react-router'

// Route definition for the Repair decision page.
// `validateSearch` accepts an optional `item` query param (passed from /decide)
// so the page stays type-safe when navigated to with search params.
export const Route = createFileRoute('/decide/repair/')({
  validateSearch: (search: Record<string, unknown>) => ({
    item: typeof search.item === 'string' ? search.item : '',
  }),
  component: RepairPage,
})

// Minimal placeholder page shown while repair services are being built out.
function RepairPage() {
  return (
    <main className="decision-page">
      <section className="decision-panel">
        <h1>Repair services</h1>
        <p>In progress.</p>
      </section>
    </main>
  )
}