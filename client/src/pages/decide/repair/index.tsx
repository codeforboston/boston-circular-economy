import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/decide/repair/')({
  validateSearch: (search: Record<string, unknown>) => ({
    item: typeof search.item === 'string' ? search.item : '',
  }),
  component: RepairPage,
})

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