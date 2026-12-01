import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createRouter, createBrowserHistory } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import './index.css';

// The client builds for GitHub Pages under /boston-circular-economy, so the
// router mounts at that base. Every route path in the app is written
// without the base; the router adds it. The app used hash history before
// this story, so old shared links still carry a hash path (/#/search?...).
// Turn one into the plain URL before the router starts, so the old link
// lands on the same page instead of the landing page. A plain in-page
// anchor (#explore-map) does not start with "#/" and is left alone.
const BASEPATH = '/boston-circular-economy';

if (typeof window !== 'undefined') {
  const hash = window.location.hash;
  if (hash.startsWith('#/')) {
    window.history.replaceState(null, '', BASEPATH + hash.slice(1));
  }
}

const router = createRouter({ routeTree, history: createBrowserHistory(), basepath: BASEPATH });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
