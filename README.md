# Keeptrip

**Keeptrip** — *Archivo Digital Moderno de Viajes* (Modern Digital Travel Archive) — is a premium, mobile-first **Progressive Web App (PWA)** that turns a traveller's routes, photos, stories and achievements into a living travel archive. It is **not** an ephemeral social feed and **not** a cold spreadsheet trip planner.

- **Version:** `v1.1.0`
- **Mode:** Hobby / 100% Free validation mode — `ENABLE_MONETIZATION = false` until explicit product sign-off.
- **Language:** JavaScript / JSX + JSDoc + Zod (no TypeScript migration).

## Highlights

- **Gamification 2.0 (Block 3.1):** 195 UN sovereign country emblems rendered as GIS 3D emblems built at build-time with `d3-geo`, plus 53 dual-architecture badges (milestone + tiered) and unlockable **Conquest Color** themes.
- **Documentary Scrollytelling Viewer:** the single editorial viewer mounted for `/trips/:id`.
- **5D-filtered Archive:** Grid and List views over your trips.
- **Wishlist / Bucket List:** countries and cities you dream of visiting.
- **Internationalisation:** Spanish (`es`) and English (`en`) across 13 modular namespaces.
- **Unified Cost-Security Kill Switch (L0–L4):** operational levels from soft-kill (geocoding) to full blackout.
- **Scale of the repo:** ~425 tracked files and ~60 test/spec files.

## Tech Stack

| Area | Technology |
| :--- | :--- |
| UI | React `^19.2.0`, react-dom `^19.2.0`, react-router-dom `^6.30.3` |
| Build | Vite (`rolldown-vite@7.2.5`), `@vitejs/plugin-react` `^5.1.1`, `vite-plugin-pwa` `^1.2.0` |
| Styling | Tailwind CSS v4 (`tailwindcss` `^4.2.4` + `@tailwindcss/postcss` `^4.2.4`), CSS-first `@import "tailwindcss"` bridged via `@config` to `tailwind.config.js` (design tokens in `theme.js`) |
| Backend | Firebase `^12.8.0` (Auth, Firestore, Storage) |
| Maps | `mapbox-gl` `^3.18.1`, `react-map-gl` `^7.1.7`, `d3-geo` `^3.1.1`, `topojson-client` `^3.1.0` |
| Motion | `framer-motion` `^12.29.2` |
| i18n | `i18next` `^25.8.14`, `react-i18next` `^16.5.6` |
| Icons | `lucide-react` `^0.563.0` |
| Validation | `zod` `^4.3.6` (boundary validation) + JSDoc |
| Testing | `vitest` `^4.0.18`, `@playwright/test` `^1.41.1`, Testing Library, `@firebase/rules-unit-testing` `^5.0.0` |

## Local Setup & Environment

```bash
git clone https://github.com/jpinosuarez/keeptrip.git
cd keeptrip
npm install        # or: npm ci
cp .env.example .env.local
```

`.env.example` documents the required variables:

- Firebase: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
- Emulators: `VITE_USE_FIREBASE_EMULATOR`, `VITE_USE_EMULATORS`
- E2E toggle: `VITE_E2E`
- Maps: `VITE_MAPBOX_TOKEN`

> Keep the emulator flags `true` for local development; they are ignored on non-localhost origins. See `docs/flujo-entornos.md`.

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite dev server (local emulators). |
| `npm run dev:staging` | Dev server against the real staging Firebase project. |
| `npm run emulators:start:persist` | Start Auth/Firestore/Storage emulators with import/export persistence. |
| `npm run emulators:exec:persist` | Run a command with emulators (persistent data). |
| `npm run build` | Production build (`vite build`). |
| `npm run build:staging` | Staging build (`vite build --mode staging`). |
| `npm run build:country-emblems` | Rebuild the 195 country-emblem catalogue (`scripts/build-country-emblems.mjs`). |
| `npm run preview` | Preview the production build. |
| `npm run preview:staging` | Preview the staging build. |
| `npm run lint` | `eslint .` (see lint-debt note below). |
| `npm run test` | Vitest run (all unit suites). |
| `npm run test:unit` | Unit suites only (excludes E2E + the Firestore rules test). |
| `npm run test:rules` | Firestore security-rules tests via emulator. |
| `npm run test:e2e` | Playwright E2E against emulators. |
| `npm run test:ci` | `vitest run` + `playwright test`. |
| `npm run audit:performance` | Lighthouse audit script. |
| `npm run deploy:staging` / `deploy:prod` | Deploy hosting + Firestore rules + Storage rules. |
| `npm run deploy:staging:hosting` / `deploy:prod:hosting` | Hosting-only deploys. |

> `npm run verify` does **not exist yet** — it is planned for **Etapa A.4**.

## Environments

| Alias | Firebase Project | Use |
| :--- | :--- | :--- |
| Local | Firebase Emulators (Auth / Firestore / Storage) | Daily development, safe and sandboxed. |
| `staging` | `keeptrip-app-staging` | Real Firebase for data that must persist (e.g. covers). |
| `default` (prod) | `keeptrip-app-b06b3` | Production deployment target. |

Full workflow in `docs/flujo-entornos.md`.

## Testing & Quality

- **Unit:** `npm run test:unit`
- **Firestore rules:** `npm run test:rules`
- **E2E:** `npm run test:e2e`
- **Full CI:** `npm run test:ci`
- **Performance:** `npm run audit:performance`
- **Lint debt:** the full `npm run lint` currently reports **pre-existing** debt (~37 errors / 7 warnings in files outside the active milestone). For scoped work, verify with targeted `npx eslint <changed-files>` + `npm run build`. Full cleanup and a real `npm run verify` are planned for **Etapa A.4**.

## Architecture (Feature-Sliced Design)

```
src/
  app/        # Providers (Auth/UI/Upload/Toast), shell, router & guards
  pages/      # Page orchestrators (landing, dashboard, trips, settings, legal)
  widgets/    # Autonomous blocks (header, sidebar, grids, travel stats, ...)
  features/   # Domain logic (viajes editor/viewer, gamification, invitations, mapa, search, share, admin-controls, onboarding)
  entities/   # Pure models & Zod schemas (viajes)
  shared/     # Config, theme, API adapters, UI atoms, hooks, utils
  i18n/       # es/en locales (13 namespaces)
e2e/          # Playwright end-to-end tests
scripts/      # Build & tooling scripts (country emblems, lighthouse)
```

Layers flow strictly downward: `app → pages → widgets → features → entities → shared`.

## Documentation & AI Guidelines

- `.clinerules` — operational guardrails & engineering rules.
- `CLAUDE.md` — concise agent guide (glossary, guardrails, stack).
- `docs/AI_AGENT_CONTEXT.md` — master codebase index for AI agents.
- `docs/FEATURE_STATUS.md` — feature inventory & roadmap status.
- `docs/flujo-entornos.md` — environments & Firebase workflow.
- `docs/guia_de_marca_y_tono_de_voz.md` — brand voice & UX writing.
- `docs/Sistema_Visual_Base_Keeptrip.md` — visual system.
- `docs/Unified Kill Switch & Cost-Security Architecture.md` — L0–L4 kill switch.
- `memory-bank/` — persistent repo context (product, architecture, decisions, roadmap).
