# Keeptrip — Progress

> Status ledger. See `activeContext.md` (current) and `docs/FEATURE_STATUS.md` (canonical status).

## 0. Snapshot
- **Version:** `v1.1.0`. **Blocks completed:** 11 (`1.0–1.3`, `2.0–2.5`, `3.1`). **Etapa A:** in progress — A.1 merged (`e416a51`, #90); `fix/ci-java-25` merged (`4e2406b`, #91); A.2 implemented on `fix/auth-context-session-logouts` (A.2a `356e88c`), pending smoke test + PR squash-merge.
- **Scale:** 426 tracked files · 61 test/spec files.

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

## 2. Etapa A checklist (branch `fix/auth-context-session-logouts`)
- ✅ **A.1** (`e416a51`, #90) — repo hygiene, rules/docs alignment, `memory-bank/` (squashed to `main`).
- ✅ **fix/ci-java-25** (`4e2406b`, #91) — `actions/setup-java@v6` (Temurin JDK 25) + pinned `firebase-tools@16.0.1`.
- 🔄 **A.2** (`fix/auth-context-session-logouts`, A.2a `356e88c`) — auth settle race guard + non-destructive profile hydration + `AuthContext.test.jsx`; pending smoke test + PR merge.
- ⏳ **A.3** — `EdicionModal.jsx` Cancel-button fix.
- ⏳ **A.4** — `<EmptyState />`, `/map` Wishlist, `/trips` filter-bar parity, `npm run verify`, `DevFloatingMenu` buttons, ESLint debt cleanup.

## 3. Paused & frozen
- **Block 3.2** (*On This Day* / Memory Capsule): paused — WIP on `feat/on-this-day-memories`.
- **Blocks 4.1–4.2 (Monetization):** frozen — `ENABLE_MONETIZATION = false`.

## 4. Upcoming roadmap
- **Block 3.3:** Co-authorship L2, permanent IDs + `uploadedBy`, Stories 9:16/4:5, generative covers *(blocked by `storage.rules` owner-only)*.
- **Block 3.4:** Public read-only share `/share/trip/:token` *(blocked by `storage.rules`)*.
- **Block 3.5:** Círculo de Amigos / Exploradores (optional).
- **Block 4.3:** 30s voice notes. **4.4:** Personal Vault (PDF + GPX/GeoJSON). **4.5:** light Free `/admin` panel. **4.6:** UI/UX v2.0 + Dark Mode. **5.1:** tone audit (es/en) + `de`/`pt` i18n.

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
