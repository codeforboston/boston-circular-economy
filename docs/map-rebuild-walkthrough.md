# Map rebuild walkthrough

This page walks through the map rebuild, in four parts. Each part pairs one diagram with a short text. Read the parts in order: code, components, diagram, decisions.

## 1. Where the map code lives

![Client layers: screens, components, services, platform, and the layer rule](01-client-layers.png)

The map code lives in the client, in four layers.

Screens hold the pages. Components hold the shared parts. Services hold the API calls. Platform holds the build and the theme.

The map itself lives in Components, as MapView.

The rule is simple. Screens never call the API. Screens ask Services. Services call the API.

Why: one layer holds the API shape. A contract change touches one layer, not every page.

Why not call the API from a screen? That shortcut would spread the API shape across every page.

The image shows the four layers and the rule. The map sits in layer 2, Components.

## 2. The parts that run

![Containers: the six parts that run, the shared shape, and the four swap seams](02-containers.png)

Six parts run the app. The image names each one.

The Web Client holds the pages and the map. The Public API is the only door to the data. The Data Store holds the merged locations.

The ETL Pipeline feeds the store. The Internal API and the Admin UI are still planned.

One shape ties the parts together. The ETL writes it. The API reads it. Neither side adds fields alone.

Four swap points sit at the foot of the image. Each one lets a part change without code changes elsewhere.

Why: parts swap at named seams. A database store can replace the file store later.

Why not wire each part straight to the next? A straight wire would freeze the shape of every part.

The image shows the six parts and the four seams.

## 3. The whole app on one page

![Big-picture layout: visitor journey, three layers, legend](03-big-picture-layout.png)

This is the whole app on one page. Read it down by layer, across by part.

A visitor moves left to right. Entry page, decide, search, results list, clinic visit.

Three layers sit below the journey. Client, API, Data and ETL.

The Client holds pages, components, services, and platform. The API is the only door from browser to data. The Data layer holds sources, ETL jobs, and the store.

Why one page? A reviewer sees the whole shape before the detail.

Why not three separate pages? The journey and the layers belong together. Split pages hide the joins.

The image is the big-picture layout.

## 4. The pattern and the decisions

![Adapter pattern: two source shapes, one shared shape](04-adapter-pattern.png)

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

## Two lines inside the images are out of date

The diagrams are older than the live app. Two lines no longer match it. The texts above do not repeat either line.

- `01-client-layers.png` says the component library is not chosen yet. The library choice was approved Nov 13, 2026: Base UI primitives with a shadcn/ui shell, themed Fleet.
- `03-big-picture-layout.png` says feedback returns 501. The live site returns 201.
