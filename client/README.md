# Client

Client-side application for the Boston Circular Economy project.

## Table of Contents

- [Running locally](#running-locally)
- [Architecture](#architecture)
  - [The four layers](#the-four-layers)
  - [The parts that run](#the-parts-that-run)
  - [The whole app on one page](#the-whole-app-on-one-page)
  - [The pattern and the decisions](#the-pattern-and-the-decisions)
  - [Where new code goes](#where-new-code-goes)
  - [Dependencies](#dependencies)
  - [Security](#security)
  - [Two lines inside the images are out of date](#two-lines-inside-the-images-are-out-of-date)
- [Routes](#routes)
  - [Route components](#route-components)
- [API calls](#api-calls)
  - [After changing the API](#after-changing-the-api)

## Running locally

Pages that load data need the API running alongside the frontend.

1. Install dependencies once, from the repo root, using the Node version in [`.nvmrc`](../.nvmrc):

   ```sh
   nvm use      # or `nvm install` the first time
   npm install
   ```

2. Start the API in one terminal (details in [`server/README.md`](../server/README.md)):

   ```sh
   cd server
   uv sync
   uv run uvicorn main:app --app-dir src --reload
   ```

3. Start the frontend in a second terminal:

   ```sh
   cd client
   npm run dev
   ```

4. Open http://localhost:5173/boston-circular-economy/. The [`/search`](http://localhost:5173/boston-circular-economy/#/search/) page shows data loaded from the API.

Vite forwards requests for `/api/...` to the API at `http://127.0.0.1:8000`, so no CORS setup is needed in development.

If the page says "Location data is not available yet", the API can't find ETL output. Set `ETL_DATA_DIR` as described in [`server/README.md`](../server/README.md).

## Architecture

![Client architecture diagram](../docs/client-architecture.svg)

The client is organized into four layers. Each layer imports only from the
layer below it so new code has one clear home.

### The four layers

**Screens** — `src/pages/`. These are the app's routes. `__root.tsx` holds the
shared layout, `index.tsx` is the home page, and `dev/` holds prototypes. See
[Routes](#routes) for the routing conventions.

**Components** — `src/components/`. Reusable presentation components belong in
`ui/`; feature components belong in domain folders such as `map/`. Domain
components should compose reusable UI components instead of duplicating them.

**Services** — `src/lib/` and the repository's `packages/` directory.
Cross-cutting client code such as typed API calls and runtime configuration
belongs in `src/lib/`. Data contracts shared with the server belong in
`packages/`.

**Platform** — configuration and entry files. `package.json` declares
third-party code, `vite.config.ts` configures the build, `tsconfig.app.json`
configures TypeScript, `index.css` holds shared styles, and `main.tsx` starts
the app.

The map itself lives in Components, as MapView.

![Client layers: screens, components, services, platform, and the layer rule](../docs/01-client-layers.png)

The rule is simple. Screens never call the API. Screens ask Services. Services call the API.

Why: one layer holds the API shape. A contract change touches one layer, not every page.

Why not call the API from a screen? That shortcut would spread the API shape across every page.

The image shows the four layers and the rule.

### The parts that run

![Containers: the six parts that run, the shared shape, and the four swap seams](../docs/02-containers.png)

Six parts run the app. The image names each one.

The Web Client holds the pages and the map. The Public API is the only door to the data. The Data Store holds the merged locations.

The ETL Pipeline feeds the store. The Internal API and the Admin UI are still planned.

One shape ties the parts together. The ETL writes it. The API reads it. Neither side adds fields alone.

Four swap points sit at the foot of the image. Each one lets a part change without code changes elsewhere.

Why: parts swap at named seams. A database store can replace the file store later.

Why not wire each part straight to the next? A straight wire would freeze the shape of every part.

The image shows the six parts and the four seams.

### The whole app on one page

![Big-picture layout: visitor journey, three layers, legend](../docs/03-big-picture-layout.png)

This is the whole app on one page. Read it down by layer, across by part.

A visitor moves left to right. Entry page, decide, search, results list, clinic visit.

Three layers sit below the journey. Client, API, Data and ETL.

The Client holds pages, components, services, and platform. The API is the only door from browser to data. The Data layer holds sources, ETL jobs, and the store.

The legend reads Free 17, Paid 101, Free and paid 29, across 147 locations.

Why one page? A reviewer sees the whole shape before the detail.

Why not three separate pages? The journey and the layers belong together. Split pages hide the joins.

The image is the big-picture layout.

### The pattern and the decisions

![Adapter pattern: two source shapes, one shared shape](../docs/04-adapter-pattern.png)

The map swaps engines without a rewrite. The Adapter pattern makes that true.

Adapter is a named pattern from the Gang of Four book (1994). It turns one shape into another.

The image shows the shape in the data layer. Two sources enter. One shape leaves.

The map uses the same shape. MapLibreProvider turns MapLibre calls into the contract's calls.

Why: the pages never learn MapLibre. A new engine needs one new file, not a rewrite.

Why not call MapLibre straight from each page? That would tie every page to one library.

Three calls sit behind this rebuild.

MapLibre, not Leaflet. Vector tiles stay sharp at 200% zoom. Raster tiles blur. The cost is size: the client script grows from about 594 kilobytes to about 1,573 kilobytes.

OpenFreeMap, not CARTO. OpenFreeMap needs no key, no account, and no bill. CARTO needs a key in the page, and the rule bars keys.

Version 6.19.0, not 5.24.1. Version 5.24.1 carries a critical flaw, scored 10 of 10. The firewall blocked it, so it never reached the live site.

Buttons, not canvas. A button takes keyboard focus and carries a spoken label. Canvas cannot do either.

184 tests pass. 1,613 text parts check clean in light and dark mode. The gates pass at each step.

### Where new code goes

- Add routes and route-only UI under `src/pages/`.
- Add reusable presentation components under `src/components/ui/`.
- Give each feature area a domain folder under `src/components/`, such as
  `src/components/map/`.
- Put shared client code and typed server calls under `src/lib/`.
- Put data shapes shared with the server under `packages/`.

Keep existing code in place unless a separate change deliberately moves it.
New code should land in exactly one layer.

### Dependencies

Declare third-party code in `client/package.json`. Commit the lockfile changes with it, so local development, CI, and deployment install the same versions. Use `dependencies` for code required by the shipped app and
`devDependencies` for build, lint, and development tools.

The component library is Base UI primitives with a shadcn/ui shell, themed Fleet (approved Nov 13, 2026).

### Security

API keys must never enter the browser bundle. The server holds private keys and
proxies third-party API calls, while the client receives only public `VITE_`
configuration. Keep authentication and request handling centralized under
`src/lib/` so the security boundary stays easy to review.

### Two lines inside the images are out of date

The diagrams are older than the live app. Two lines no longer match it. The texts above do not repeat either line.

- `01-client-layers.png` says the component library is not chosen yet. The library choice was approved Nov 13, 2026: Base UI primitives with a shadcn/ui shell, themed Fleet.
- `03-big-picture-layout.png` says feedback returns 501. The live site returns 201.

## Routes

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are defined as files under `src/pages/`, and the router configuration is auto-generated from that directory.

- `src/pages/__root.tsx` — root layout wrapping all routes (shared nav, providers, etc.)
- `src/pages/index.tsx` — the `/` home route
- `src/pages/dev/` — development/prototype-only routes

To add a new route, create a file at the corresponding path under `src/pages/`. Each file must export a `Route` created with the appropriate TanStack Router helper (`createFileRoute`, `createRootRoute`, etc.). See the [TanStack Router file-based routing docs](https://tanstack.com/router/latest/docs/routing/file-naming-conventions) for routing syntax.

| File | Route |
|------|-------|
| `src/pages/index.tsx` | `/` |
| `src/pages/about.tsx` | `/about` |
| `src/pages/items/index.tsx` | `/items` |
| `src/pages/items/$id.tsx` | `/items/:id` |
| `src/pages/resources/get-involved.tsx` | `/resources/get-involved` |

### Route components

Components used only by a single route live in a `-components/` directory next to that route's `index.tsx`.

| File | Used by |
|------|---------|
| `src/pages/items/-components/ItemCard.tsx` | `src/pages/items/index.tsx` |
| `src/pages/items/-components/ItemDetail.tsx` | `src/pages/items/$id.tsx` |

The `-` prefix ensures these directories are not treated as route segments by TanStack Router.

## API calls

Code that talks to the backend lives in `src/api/`, with one file per backend endpoint, named after it. Requests are typed with [openapi-fetch](https://openapi-ts.dev/openapi-fetch/), and [TanStack Query](https://tanstack.com/query) handles caching and loading/error state.

| File | Purpose |
|------|---------|
| `src/api/search.ts` | `GET /api/v1/search` |
| `src/api/feedback.ts` | `POST /api/v1/feedback` |
| `src/api/client.ts` | Shared typed fetch client and `ApiError` |
| `src/api/queryClient.ts` | Shared TanStack Query client and defaults |
| `src/api/openapi.json`, `src/api/schema.d.ts` | Generated from the FastAPI code. Don't edit by hand. |

Pages load data in their route `loader` and read it with `useSuspenseQuery`. See `src/pages/search/index.tsx` for an example with loading, error, and empty states.

### After changing the API

When you change an API route or model in `server/`:

1. Run `npm run gen:api` in `client/` (requires [uv](https://docs.astral.sh/uv/)). This regenerates `openapi.json` and `schema.d.ts`.
2. Run `npm run build` to see any frontend code the change broke.
3. Commit the regenerated files with the backend change.
