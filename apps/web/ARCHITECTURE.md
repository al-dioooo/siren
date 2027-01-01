# Web App Architecture

The web app uses a feature-folder architecture. Route segments stay thin; domain logic and UI live in feature folders.

## Layout

```
src/
  app/                  # Route segments ONLY: page.tsx, layout.tsx, loading.tsx,
                        # error.tsx, not-found.tsx. Pages compose features — no
                        # business logic, no presentational JSX beyond composition.
  features/             # One folder per domain feature. Each owns its
    alerts/             #   components/  client+server components for the feature
    cases/              #   hooks/       feature-specific React hooks
    vessels/            #   actions/     server actions for the feature
    analytics/
    audit/
    console/            # admin test tools
    auth/               # login form
    assistant/
    dashboard/          # shell and navigation, the dashboard frame itself
    onboarding/         # first-login guided tour
    landing/            # public landing page sections
  components/
    ui/                 # coss ui primitives on Base UI. Generic, no domain knowledge.
    shared/             # cross-feature pieces: page frame, panel, pager, severity,
                        # status, timeline, hold button, route states, echart wrapper.
    map/                # Mapbox base map, single-location map, vessel track drawing.
  lib/                  # auth client, formatting, browser events, app-wide constants.
  server/               # server-only: API fetch with forwarded cookies, session.
```

The Command page is `features/alerts/components/command/`: `command-view.tsx` owns
selection, replay time and filters; `command-map.tsx` and `time-deck.tsx` render them.

## Styling

Design tokens live in `src/app/globals.css` (Tailwind v4 `@theme`). Mapbox and ECharts
cannot read CSS variables, so their hex values are mirrored in `components/map/theme.ts`
and `components/shared/echart.tsx`. Change all three together.

The map uses Mapbox's `dark-v11` style, recoloured on load in `components/map/siren-map.tsx`.
There is no Mapbox Studio style. WPP, EEZ and MPA boundaries come from the tilesets in
`.env.local`.

## State

Filters, scope, time range and map layers live in the URL via nuqs, so links reproduce
the view. Components that do not share a parent (live subscriber, map, tour, assistant)
communicate through the window events in `lib/realtime-events.ts`.

## Import rules (lint-enforced)

1. `app/` may import from `features/`, `components/`, and `lib/`.
2. `features/` may import from `components/` and `lib/` — **never** from `app/`.
3. Features may **not** import from sibling features. Anything two features need
   belongs in `components/shared/` (presentational) or `lib/` (logic/constants).

## Client/server boundary

Page files remain server components. `"use client"` belongs at the leaf component
level inside features. Client components must import constants from
`@siren/shared/constants` (zod-free); zod schemas are server-only.

## Bundle discipline

Heavy modules (mapbox-gl, echarts, the assistant, the onboarding tour) load via
`next/dynamic` / dynamic `import()` so they stay out of first-load JS. Before
adding a top-level import >20KB gzipped to a client component, check the build
route table.
