import { createRootRoute, Link, Outlet, useRouterState } from '@tanstack/react-router';
import AppHeader from '../components/AppHeader';
import './NotFound.css';

export const Route = createRootRoute({
  component: RootLayout,
  // S7.3: the global 404 page. An address that matches no route renders
  // this inside the normal shell (header and footer stay), instead of a
  // blank page. The server serves index.html for unknown paths
  // (server/src/index.ts, SPA fallback), so a refresh or a shared link
  // to a wrong address lands here too, not on a server error.
  notFoundComponent: NotFoundPage,
});

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <h1>We could not find that page.</h1>
      <p>
        This address does not match a page in the tool. The link may be mistyped, or the page may
        have moved.
      </p>
      <ul className="not-found-page__links">
        <li>
          <Link to="/">Start over</Link>
        </li>
        <li>
          <Link to="/decision/goal">Find repair help</Link>
        </li>
        <li>
          <Link to="/explore">Browse the map</Link>
        </li>
      </ul>
    </main>
  );
}

function RootLayout() {
  // The footer feedback link carries the page it was opened from, so a
  // tool report records where it came from (S7.2).
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
      <div className="app-shell">
        <AppHeader />
        <Outlet />
        <footer className="app-footer">
          <div>
            <strong>City of Boston · Zero Waste Boston</strong>
            <span>Repair and reuse decision tool</span>
          </div>
          <span>
            Prototype listings are for planning. Contact a provider before making a trip.
          </span>
          <Link to="/feedback" search={{ kind: 'tool', page: pathname }}>
            Give feedback
          </Link>
        </footer>
      </div>
  );
}
