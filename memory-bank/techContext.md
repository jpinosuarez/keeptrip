# Keeptrip — Tech Context

> Exact stack, scripts, environments, rules and hygiene. See `systemPatterns.md` (architecture), `activeContext.md` (current state), `README.md` and `docs/flujo-entornos.md`.

## 1. Language & typing policy
- **JS/JSX + JSDoc + Zod — NO TypeScript migration** (no `.ts`/`.tsx`, no `tsconfig`).

## 2. Verified stack (`package.json`, v1.1.0)
- **UI:** React `^19.2.0`, react-dom `^19.2.0`, react-router-dom `^6.30.3`.
- **Build:** Vite (`npm:rolldown-vite@7.2.5`), `@vitejs/plugin-react ^5.1.1`, `vite-plugin-pwa ^1.2.0`.
- **Styling:** Tailwind CSS v4 (`tailwindcss ^4.2.4` + `@tailwindcss/postcss ^4.2.4`); CSS-first `@import "tailwindcss";` in `src/shared/config/styles/index.css`, bridged via `@config "../../../../tailwind.config.js"` to the token config that reads `theme.js`.
- **Backend:** Firebase `^12.8.0` (Auth, Firestore, Storage).
- **Data/Geo:** Zod `^4.3.6`, `mapbox-gl ^3.18.1`, `react-map-gl ^7.1.7`, `d3-geo ^3.1.1`, `topojson-client ^3.1.0`.
- **Motion & i18n:** `framer-motion ^12.29.2`; `i18next ^25.8.14` / `react-i18next ^16.5.6` (13 JSON namespaces `es`/`en`).
- **Icons:** `lucide-react ^0.563.0`.
- **Testing:** `vitest ^4.0.18`, `@playwright/test ^1.41.1`, `@firebase/rules-unit-testing ^5.0.0`, Testing Library.

### 2.1 Key config files
- `src/shared/config/theme.js` (tokens), `featureFlags.js`, `styles/index.css` (`@import` + `@config`), `vite.config.js` (aliases, PWA, manualChunks), `postcss.config.js` (`@tailwindcss/postcss`), `eslint.config.js` (flat), `jsconfig.json` (aliases).

## 3. npm scripts (real, from `package.json`)
- **Dev/build:** `dev`, `dev:staging`, `build`, `build:staging`, `build:country-emblems`, `preview`, `preview:staging`.
- **Emulators:** `emulators:start:persist`, `emulators:exec:persist`.
- **Deploy:** `deploy:staging`, `deploy:prod`, `deploy:staging:hosting`, `deploy:prod:hosting`.
- **Quality:** `lint` (`eslint .`), `test`, `test:unit`, `test:rules`, `test:e2e`, `test:ci`, `audit:performance`.
- ⚠️ **`npm run verify` does NOT exist yet** — planned for **Etapa A.4** (lint + i18n parity + anti-copy grep + deep-import scan).
- **Deploy guardrail:** use `deploy:staging`/`deploy:prod` (hosting + rules + storage); never hosting-only for kill-switch changes.

## 4. Environments
- **Local:** Firebase Emulators (Auth/Firestore/Storage) — `VITE_USE_EMULATORS=true`.
- **Staging:** `keeptrip-app-staging` (`npm run dev:staging`).
- **Default / prod:** `keeptrip-app-b06b3`. See `docs/flujo-entornos.md`.

### 4.1 Environment variables (`.env.example`)
- Firebase: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
- Emulators: `VITE_USE_FIREBASE_EMULATOR`, `VITE_USE_EMULATORS`; E2E: `VITE_E2E`; Maps: `VITE_MAPBOX_TOKEN`.

## 5. Verified security rules snapshot
- `firestore.rules`: `sharedWith` governs trip read sharing; `create` guard checks `ownerId` (⚠️ open discrepancy vs. `ViajeSchema.userId`).
- `storage.rules`: `usuarios/{userId}/**` is **owner-only** (blocks Blocks 3.3 & 3.4); `curated/**` is public-read / curation-admin-write.

## 6. CI & repo hygiene
- `package-lock.json` is **protected** (used by `npm ci` in `.github/workflows/e2e.yml`).
- `.gitignore`/`.clineignore` hardened (stray lint/audit artifacts ignored).
- `public/world-map-blank.opt.svg` is kept in the repo (live `LandingPage.jsx` asset) and masked from LLM context.

### 6.1 CI workflow (`.github/workflows/e2e.yml`)
- `npm ci` → `playwright install chromium` → `npm run test:unit` → `firebase emulators:exec` running the Firestore rules test + Playwright E2E.

## 7. Scale & quality baseline
- **425 tracked files** once A.1c-2 is committed (419 pre-A.1c + 6 `memory-bank/`); **60 test/spec files**.
- **ESLint baseline:** full `npm run lint` fails on **pre-existing** debt (37 errors / 7 warnings outside A.1 scope). Use targeted `npx eslint <changed-files>` + `npm run build` until remediated in Etapa A.4.

## 8. Local quickstart
- `npm install` (or `npm ci`) → `cp .env.example .env.local` → `npm run dev` (emulators). Full steps in `README.md`.

## 9. Related documents
- Siblings: `projectbrief.md`, `productContext.md`, `systemPatterns.md`, `activeContext.md`, `progress.md`.
- `README.md`, `docs/flujo-entornos.md`, `docs/AI_AGENT_CONTEXT.md`.

## 10. Notes
- `npm run verify` will formalize lint + i18n `es`/`en` parity + anti-copy grep + deep-import scan in **Etapa A.4** (see `activeContext.md`).
- Prefer `npm ci` in CI (lockfile committed) and `npm install` locally.
