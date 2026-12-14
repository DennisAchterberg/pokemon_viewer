# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A retro Pokédex PWA for phone and browser, built on PokéAPI with Vite, React and TypeScript.

## Commands

```powershell
npm run dev                               # dev server on :5173 (no service worker)
npm run build                             # type check (app and tests) + production build
npm run preview                           # serve dist/ with the service worker, :4173
npm run lint
npm test                                  # all tests once
npm test -- src/domain/evolution.test.ts  # one file
npm test -- -t "regional forms"           # tests matching a name
```

- In the user's PowerShell, scripts may be blocked: use `npm.cmd` there.
- Vite refuses a second dev or preview server for this project. Add `--bypass-lock --port <other>`
  instead of stopping a server the user started. Stopping the `npm` wrapper can leave the `node`
  server running, so check the port afterwards.

## Architecture

Data flows `api/` (fetch and response types) → `hooks/usePokedexData.ts` (React Query) →
components. Anything that turns API data into display text or decisions belongs in `domain/`
as pure functions, where it is tested without React.

**One page, two panels.** `pages/PokedexPage.tsx` serves both `/` and `/pokemon/:id` and always
keeps `ListPanel` mounted, so search, filters and scroll position survive a visit to a detail
view. CSS shows both panels on wide screens and one on narrow screens, using `visibility`
(`display: none` would lose the scroll position). The list preview follows user scrolling, so
scrolls made by the app must be told apart from the user's (`autoScrollTop` in `ListPanel`).

**The list costs one request.** It comes from the species list alone, and sprite URLs are built
from the dex number. Generation filtering uses fixed ID ranges (`domain/dex.ts`, which also holds
`MAX_DEX_ID`). Only type filtering calls the API.

**Offline support spans three places** that must stay consistent:

- `queryClient.ts`: `networkMode: 'always'`, otherwise React Query pauses offline and the service
  worker never gets to answer from its cache.
- `vite.config.ts`: Workbox runtime caching for API JSON and sprite PNGs. Cries are not cached.
- `components/Sprite.tsx`: `crossOrigin="anonymous"`, otherwise each cached image counts as
  several MB of quota.

`DetailPanel` also fetches evolution and encounter data before those tabs are opened, so a
visited Pokémon is complete offline. Data already on screen takes precedence over a failed
refetch.

**Settings** (`settings/`) are React context persisted to `localStorage`, validated on load.

- A theme is an entry in `THEMES` plus a `:root[data-theme=…]` block in `styles/tokens.css`.
  `global.css` uses only those color tokens; dark themes also need their own `--page-bg` and
  `--title-shadow`. Colors are pastel (about 20% less saturated than the references).
- A sprite set is one entry in `SPRITE_SETS` (`domain/sprites.ts`); IDs beyond its `maxId` fall
  back to the Gen-3 and newer sets. Gen-3 Emerald is the default.

**Evolution texts** (`domain/evolution.ts`) depend on many optional API fields, and one species
can carry methods for several games and regional forms. Base new test cases on real PokéAPI
responses, including the real `trigger` names.

**Static hosting:** `HashRouter` and `base: './'` let the build run from any sub-folder without
server rewrites.

## Testing

Tests run in Node by default. Component tests opt into a DOM with `// @vitest-environment jsdom`,
stub `fetch`, and render `<App />` inside a `MemoryRouter`. jsdom does no layout, so check layout,
scrolling, themes and offline behaviour in a real browser. When testing offline in Chrome, cut
the service worker's network too: page-level offline emulation does not reach it.

## Project constraints

- `reference images/` holds third-party artwork: design reference only, gitignored, never
  shipped. The device casing and app icons are drawn from scratch.
- Unofficial, non-commercial fan project.
- UI text and Pokémon data are in English.
