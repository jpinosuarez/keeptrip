# Keeptrip — Progress

> Status ledger. See `activeContext.md` (current) and `docs/FEATURE_STATUS.md` (canonical status).

## 0. Snapshot
- **Version:** `v1.1.0`. **Blocks completed:** 11 (`1.0–1.3`, `2.0–2.5`, `3.1`). **Etapa A:** A.1 (`e416a51`, #90), `fix/ci-java-25` (`4e2406b`, #91), A.2 (`cc6a862`, #92), A.3 (`50a0818`, #93) and **A.3b (`9266c3e`, #94)** merged to `main`; **A.4 ✅ complete on `chore/a4-polish-verify-and-lint`** (pending push/PR/Staging smoke/squash-merge).
- **Scale:** 434 tracked files · 66 test/spec files. **ESLint `0/0` · `npm run verify` 4/4** (ESLint, 13-namespace `es`/`en` parity, anti-copy, deep-import scan) · `npm run test:unit` 57/57 (482 passed | 1 skipped) · `npm run build` exit 0.

## 1. Works today (`v1.1.0` — 11 completed blocks)
- `1.0` `.clinerules`/`.clineignore`/Context IA — 23/10/2026
- `1.1` `EdicionModal` date hydration fix — 23/10/2026
- `1.2` Stop date overlap / Day Trips — 23/10/2026
- `1.3` 60fps scroll + Lighthouse — 26/10/2026
- `2.0` Onboarding *"Raíces y Base"* + birth/residence pins — 02/11/2026
- `2.1` Full-screen Documentary (Scrollytelling) Viewer — 03/11/2026
- `2.2` List mode + advanced filters (`TripsPage`) — 03/11/2026
- `2.3` Deep stats panel (`/hub`) — 04/11/2026
- `2.4` Per-stop micro-chronicle + photo flow + editor-close fix — 06/11/2026
- `2.5` Wishlist / Bucket List on map — 08/11/2026
- `3.1` Gamification 2.0: 195 GIS 3D emblems, 53 dual badges, Conquest Color — 11/11/2026
- **Note:** `CHANGELOG.md` records the automated `v1.1.0` tag at **2026-10-21** (release-please); the dates above are the documented Roadmap-v2 closure dates.

## 2. Etapa A checklist (branch `chore/a4-polish-verify-and-lint`)
- ✅ **A.1** (`e416a51`, #90) — repo hygiene, rules/docs alignment, `memory-bank/` (squashed to `main`).
- ✅ **fix/ci-java-25** (`4e2406b`, #91) — `actions/setup-java@v6` (Temurin JDK 25) + pinned `firebase-tools@16.0.1`.
- ✅ **A.2** (`cc6a862`, #92, 30/12/2026) — auth cold-start settle race guard + non-destructive profile hydration + `AuthContext.test.jsx` (10 tests); `52/52` unit files (`439 passed / 1 skipped`); deployed to Staging & Production (Kill Switch visible/working in Staging). Watch: `browserLocalPersistence` on iOS Safari / installed PWA.
- ✅ **A.3** (`50a0818`, #93, 30/12/2026) — legacy `EdicionModal.jsx` single-owner cancel, null-`viaje` guard, `type="button"`/`data-testid`, `formData` → `headerFormData` (6 `no-undef` fixed); `EdicionModal.test.jsx` 6/6, `EditorFocusPanel.test.jsx` 10 passed | 1 skipped; live editor verified OK in Staging; zero deploy needed; ESLint total re-measured in A.4.
- ✅ **A.3b** (`9266c3e`, #94) — celebration modal bounded scroll (`min(90dvh, 720px)` + internal `overflow-y-auto`), sticky close (>= 44x44px) & footer CTA outside scroll, safe-area padding, Escape/backdrop/`role="dialog"`/`aria-modal`, reduced-motion via `useSyncExternalStore` + `matchMedia`, cancellable confetti; `useAchievements.js` `uid`-scoped seen-once (`keeptrip_seen_achievements_<uid>`) with non-destructive Hybrid Firestore sync, single batched dismiss write, upgrade-only level dedupe, legacy key deleted without migration, `resetSeenState(uid)` replay seam; 26 new tests (`CelebrationQueue.test.jsx` 10 + `useAchievements.test.js` 16).
- ✅ **A.4** (`chore/a4-polish-verify-and-lint`; commits `f508894` → `57d4726`; pending PR/Staging smoke/squash-merge) — repo-wide ESLint `0/0`; `npm run verify` 4/4 (`scripts/verify.mjs`); unified `<EmptyState />` + `/map` hydration guard + `/trips` parity; Home `TravelStatsWidget` (`"3.446 km"` no-wrap + mobile-safe CTA); `[BUG-I18N-BADGES-01]` (53/53 badges, `_one`/`_other`, `🎯` stripped); `useAchievements.js` static imports; `400px → 420px` docs. *"Aventuras recientes"* bottom clipping deferred to **Block 4.6**.
- ⏳ **A.5 (P2)** — DX tools audit & local-simulator split (`src/shared/dev/`, `DevFloatingMenu`, `seedDevData`, `useDevGodMode`, persona switcher, `window.__test_*`; founder-config vs emulator dev-user reconciliation without weakening Staging/Prod rules; `ENABLE_DEV_TOOLS` 0-byte tree-shake check; `firebase-tools` → devDependencies; `caniuse-lite` update; wire `resetSeenState(uid)` for the "Reset Achievements" action; treat `LevelUpModal.jsx` as a dead-code removal candidate).
- ⏳ **A.5b (P2)** — manual Git branch pruning (`git fetch --all --prune`, classify merged vs unmerged, `archive/<branch>` tags before deleting). Protected: `main`, `feat/on-this-day-memories`, active `release-please`.
- ⏳ **A.5c (P2)** — 4-wave legacy audit & cleanup (*"Frozen ≠ Legacy"*): Wave 1 dead code (`EdicionModal.jsx`, `LevelUpModal.jsx`, migrate last `EmptyStateCard.jsx` caller `CountryEmblemGrid.jsx:169` then delete it); Wave 2 FSD/tooling/dupes (8 deep imports → aliases, duplicate `TravelStatsWidget.test.jsx`, `[DEUDA-A11Y-SCHEMA-01]`, ESLint JSX `Icon` blind spot); Wave 3 discovery (dead exports/deps/unused i18n keys, consolidated flags, two internal nav-item IDs in `Sidebar.jsx:51,316`); Wave 4 polish (`<EmptyState />` icons, residual `400px` caps, `TripsPage` intra-route edge case).
- 🚦 **Release Gate:** once `chore/a4-polish-verify-and-lint` is squash-merged to `main`, CI is green and the Staging smoke test passes, the rolling `release-please` PR is **merge-ready** (`git checkout main && git pull --ff-only origin main` before the final Prod deploy to sync `__APP_VERSION__` / `CHANGELOG.md`). **A.5 / A.5b / A.5c do not block the release cut.**

## 3. Paused & frozen
- **Block 3.2** (*On This Day* / Memory Capsule): paused — WIP on `feat/on-this-day-memories`.
- **Blocks 4.1–4.2 (Monetization):** frozen — `ENABLE_MONETIZATION = false`.

## 4. Upcoming roadmap
- **Block 3.3:** Co-authorship L2, permanent IDs + `uploadedBy`, Stories 9:16/4:5, generative covers *(blocked by `storage.rules` owner-only)*.
- **Block 3.4:** Public read-only share `/share/trip/:token` *(blocked by `storage.rules`)*.
- **Block 3.5:** Círculo de Amigos / Exploradores (optional).
- **Block 4.3:** 30s voice notes. **4.4:** Personal Vault (PDF + GPX/GeoJSON). **4.5:** light Free `/admin` panel. **4.6:** UI/UX v2.0 + Dark Mode *(also absorbs the deferred "Aventuras recientes" Home card bottom-clipping fix)*. **5.1:** tone audit (es/en) + `de`/`pt` i18n.

## 5. Etapa D (free launch & mobile)
- Android / Google Play **free** + **Capacitor** cross-platform standard.
- Public `/privacy`, `/terms`, `/impressum`, `/delete-account` (cascade delete).
- Landing v2.0 *Beta Gratuita* + FinOps limits.

## 6. Future backlog
- `[IDEA-EXIF-01]` — passive EXIF date without GPS.
- `[IDEA-PLANNER-01]` — planner mode (`status: 'planned'`).
- `[IDEA-REWARDS-01]` — only after monetization is enabled.

## 7. Definition of done (Etapa A)
- Docs aligned + `memory-bank/` established; targeted `npx eslint <changed-files>` clean + `npm run build` green; footnotes cleaned; PR squash-merged by the Director.

## 8. Related documents
- Siblings: `projectbrief.md`, `productContext.md`, `systemPatterns.md`, `techContext.md`, `activeContext.md`.
- `docs/FEATURE_STATUS.md`.
