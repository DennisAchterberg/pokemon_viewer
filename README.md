# Pokédex

A retro Pokédex for phone and browser, built on [PokéAPI](https://pokeapi.co/) with
Vite, React and TypeScript. It can be installed as an app (PWA).

## Commands

```powershell
npm install
npm run dev       # development server (no offline caching here)
npm test          # unit and component tests (Vitest)
npm run lint
npm run build     # production build in dist/
npm run preview   # serve the build, including the service worker
```

## Features

- List of all 1025 Pokémon with search by name or number, generation and type filters
- Detail view: Info (types, size, Pokédex text, cry, stats, abilities),
  Evolution, Area (encounter locations per game)
- Settings: five themes and nine sprite sets (Gen-3 Emerald by default), stored in the browser
- Offline: Pokémon you have opened stay available without a connection
  (cries are not cached)

## Phone

Installing and offline mode need HTTPS (or `localhost`). To install it on a phone,
deploy `dist/` to a static host such as GitHub Pages. `npm run preview -- --host`
lets a phone in the same Wi-Fi open the app, but without offline support.

## Layout

| Path | Content |
|---|---|
| `src/api` | PokéAPI requests and response types |
| `src/domain` | Pure logic: sprites, formatting, filters, encounters, evolution |
| `src/components`, `src/pages` | UI |
| `src/styles/tokens.css` | Color palette and sizes |

Pokémon names and sprites belong to Nintendo / Game Freak. Personal, non-commercial use.

This is an unofficial fan project, built with [Claude Code](https://claude.com/claude-code).
