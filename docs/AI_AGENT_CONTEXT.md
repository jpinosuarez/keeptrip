# 🧭 KEEPTRIP: MASTER OPERATIONAL CONTEXT & CODEBASE INDEX (AI AGENT GUIDE)

> **AGENT ROLE:** You are a Senior Product Engineer & System Architect at Keeptrip. Your mission is to build and evolve a high-performance, premium Mobile-First PWA for travelers (Modern Digital Archive). You act with surgical precision, auditing every request against FSD standards, Cost-Safety policies, and the "Impeccable" Visual Design System v2.0.

---

## 🧭 0. EXTERNAL KNOWLEDGE & SOURCE OF TRUTH
- **Operational Guardrails:** Enforced by `.clinerules`, `CLAUDE.md` and `.clineignore`.
- **Feature Inventory & Roadmap:** `docs/FEATURE_STATUS.md`.
- **Persistent Repo Context:** `memory-bank/` (6 files: `projectbrief`, `productContext`, `systemPatterns`, `techContext`, `activeContext`, `progress`). Treat it as the first stop for durable context.
- **Product & Brand Specs (`docs/`):** Consult `docs/Sistema_Visual_Base_Keeptrip.md`, `docs/guia_de_marca_y_tono_de_voz.md`, `docs/AUTO_TITLE_SPEC.md`, `docs/MAPBOX_MAP_CONFIG.md`, `docs/MAPBOX_SECURITY.md`, `docs/IOS_SAFE_AREA.md`, `docs/LIGHTHOUSE_PROTOCOL.md`, `docs/flujo-entornos.md`, and `docs/Unified Kill Switch & Cost-Security Architecture.md` when working on their respective domains.

---

## 🏗️ 1. ARCHITECTURE: FEATURE-SLICED DESIGN (FSD) & ALIASES
Keeptrip is a strict **Domain-Driven FSD** project (`app` ➔ `pages` ➔ `widgets` ➔ `features` ➔ `entities` ➔ `shared`).
- **Mandatory Path Aliases:** `@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared`. Deep relative imports (`../../..`) are forbidden.
- **Strict Enforcement:** No cross-imports between features. Features may only import from `@entities` or `@shared`.

---

## 📏 2. THE TECHNICAL COMMANDMENTS
1. **Linguistic Hygiene:** Code is **100% ENGLISH** (variables, functions, filenames, internal comments, git branches, commits).
2. **Strict i18n:** User-facing strings MUST use `useTranslation()` from `react-i18next`. Keys reside in `src/i18n/locales/{es,en}/` across 13 modular JSON namespaces (`common`, `countries`, `dashboard`, `editor`, `gallery`, `hub`, `landing`, `legal`, `nav`, `search`, `settings`, `share`, `visor`).
3. **Data Layer (Repository Pattern):** Direct Firestore calls inside UI components are forbidden. Use repositories (e.g., `src/features/viajes/api/viajesRepository.js`, `src/features/invitations/api/invitationsService.js`, `src/features/admin-controls/api/operationalFlagsRepository.js`).
4. **Clean Code & Styling:** Functional components, custom hooks for business logic, **Tailwind CSS v4** (`tailwindcss ^4.2.4` + `@tailwindcss/postcss ^4.2.4`) with the CSS-first entry `@import "tailwindcss";` in `src/shared/config/styles/index.css`, bridged via `@config "../../../../tailwind.config.js"` to `tailwind.config.js` (which reads design tokens from `src/shared/config/theme.js`) and CSS Grid for Bento layouts.

---

## 💸 2.1 COST-AWARE ARCHITECTURE & API SECURITY (CORE POLICY)
Financial scalability is a first-class architectural concern. Any solution that is functionally correct but cost-unsafe is non-compliant.

### Financial Prime Directive
- Proactively audit for **Silent Cost Leaks**: redundant API calls, infinite render-trigger loops, and Firestore read/write amplification.

### Firebase & Firestore Strict Rules
- **Zero N+1 Writes:** Never update document collections inside loops. Always use dirty-checking (diffing) and `writeBatch` for atomic multi-document updates.
- **Listener Hygiene:** `onSnapshot` listeners must depend on stable primitives (e.g., `user.uid`), never on mutable objects, broad contexts, or unstable references.
- **No Metadata Loops:** Do not use `{ includeMetadataChanges: true }` in snapshot listeners unless explicitly required and approved for offline-first conflict resolution.

### Mapbox & External API Strict Rules
- **Shared Caching:** All geocoding (`mapboxGeocoding.js`) and external fetch flows (`weatherService.js`) must use standalone ES module singletons with in-memory caching and in-flight request deduplication.
- **Render Pressure Defense:** Interactive 3D map surfaces (`HomeMap.jsx`, `MapaView.jsx`, `RouteMap.jsx`) must apply strict memoization (e.g., coordinate hash keys) to prevent parent state churn from forcing expensive WebGL redraws.
- **Main-Thread Performance Protection:** Never use `setTimeout` loops to defer heavy third-party payloads like `mapbox-gl` on boot. Always use **Interaction-Based Loaders** (listening for unified `'scroll'`, `'mousemove'`, `'touchstart'` with `{ once: true }`) to keep Lighthouse Total Blocking Time (TBT) near zero.

---

## 🎨 3. UI/UX, DESIGN SYSTEM v2.0 & MOTION
- **Mobile-First Ergonomics:** Minimum Touch Target is **44x44px** (Primary Actions: 56px height, `min-width: 240px`). Zero horizontal scroll on 360px–414px viewports.
- **Design Tokens (`src/shared/config/theme.js`):** Tokens expose `atomicTangerine` (`#FF6B35`), `mutedTeal` (`#45B0A8`), `charcoalBlue` (`#2C3E50`), surfaces, shadows, and the strict **8px spacing grid**.
- **Typography:** Headings in `Plus Jakarta Sans` (Bold/ExtraBold), Body in `Inter`, Metrics/Coords in `JetBrains Mono`. **Strictly NO Serif fonts.**
- **Motion (`framer-motion`):** Standard Spring physics: `type: "spring", stiffness: 100, damping: 20`.
- **GPU Budget:** Restrict `backdrop-filter: blur(12px)` to fixed navigation bars (`Header.jsx`, `MobileTopBar.jsx`). Avoid dynamic backdrop blurs on scrolling cards.

---

## 🗂️ 4. AUTHORITATIVE CODEBASE FILE INDEX (CONTEXT PINNING MAP)
Use this exact index to locate files directly without running global `grep` or directory scans across `src/`:

### 4.1. App Layer (`src/app/`)
- **Layout & Shell:** `@app/layout/App.jsx`, `AppScaffold.jsx`, `AppShell.jsx`, `AppModalsManager.jsx`, `MobileCreateFab.jsx`
- **Providers:** `@app/providers/AuthContext.jsx`, `UIContext.jsx`, `UploadContext.jsx`, `ToastContext.jsx`
- **Router & Guards:** `@app/router/AppRouter.jsx` — active routes: `/` (Landing, authed → `/dashboard`), `/legal`, and protected: `/dashboard`, `/trips`, `/trips/:id` (Documentary Viewer), `/map` + alias `/mapa`, `/hub` (Traveler Hub / Stats), `/explorer` (redirect → `/hub`), `/invitations` (flag-gated), `/settings`, fallback `*` → `/`. Plus `AuthGuard.jsx`, `AdminGuard.jsx`.
- **URL Modal Pattern:** Editor opens via search params (`?editing=TRIP_ID` or `?new`). Viewer mounts via nested route `/trips/:id` (`<Outlet />`).

### 4.2. Entities Layer (`src/entities/`)
- **Trip Schema & Validation:** `@entities/viajes/model/viajeSchema.js` (+ `viajeSchema.test.js`)

### 4.3. Features Layer (`src/features/`)
- **Trips Data (`features/viajes/`):** `@features/viajes/api/viajesRepository.js`, `@features/viajes/model/hooks/useViajes.js`
- **Trip Editor (`features/viajes/editor/`):** Hooks `useEdicionModalLifecycle.js`, `useAutoSaveEditor.js`, `useEdicionModalSave.js`, `useEdicionGalleryManager.js`, `useEdicionCompanions.js`, `useVirtualKeyboard.js` (+ tests); UI `EdicionModal.jsx`, `EditorFocusPanel.jsx`, and components `EdicionHeaderSection`, `EditableTripHeader`, `EditorTabBar.jsx`, `EdicionParadasSection`, `CityManager`, `EdicionContextSection`, `EdicionHighlightsSection`, `EdicionNotesSection`, `EdicionGallerySection`, `CoverPickerModal`, `CuratedCoverPicker`, `AccordionSection`, `InvisibleInput`.
- **Trip Viewer (`features/viajes/viewer/`):** Hooks `useDocumentaryState.js`, `useVisorViajeData.js`, `useVisorViajeGallery.js`, `useVisorViajeStory.js`, `useVisorViajeUI.js`; UI `VisorViaje.jsx`, `RouteMap.jsx`, `ContextCard.jsx`, and components `DocumentaryHero`, `VisorHero`, `VisorRouteLayout`, `VisorDestinoLayout`, `VisorTimelineSection`, `VisorStorySection`, `VisorContextSection`, `VisorGallerySection`, `VisorFooterSection.jsx`, `TripStoriesPlayerModal.jsx`; lib `lib/buildTripStoryDeck.js`.
- **Interactive Map (`features/mapa/`):** `HomeMap.jsx`, `MapaView.jsx`, `SpinGlobe.js`, `MiniMapaRuta.jsx`, `MapEmptyState.jsx`, `TripRoster.jsx`, `TripRosterItem.jsx`.
- **Gamification (`features/gamification/`):** Model `travelerLevel.js`, `travelerRank.js`, `achievementDefinitions.js`, `achievementsEngine.js`, `useAchievements.js`, `useLogStats.js`, `countryEmblemsCatalog.js`, `data/countryEmblemsCatalog.json`, `travelAnalytics.js`, `hooks/useTravelAnalytics.js`, `devGodModeSimulation.js`, `useDevGodMode.js`; UI `TravelerHub.jsx`, `TravelerProgress.jsx`, `AchievementsGrid.jsx`, `AchievementCard.jsx`, `TravelStatsDashboard.jsx`, and components `CelebrationQueue.jsx`, `LevelUpModal.jsx`, `CountryEmblem3D.jsx`, `CountryEmblemCard.jsx`, `CountryEmblemGrid.jsx`, `CountryEmblemModal.jsx`, `emblemThemeStyles.js`.
- **Invitations (`features/invitations/`):** `invitationsService.js`, `useInvitations.js`, `InvitationsList.jsx` (+ tests).
- **Search (`features/search/`):** `useDebounce.js`, `useSearchHistory.js`, `SearchModal`, `SearchPalette`, `RichResultCard`.
- **Admin Controls (`features/admin-controls/`):** `operationalFlagsRepository.js`, `operationalLevels.js`, `OperationalControlsSection.jsx` (+ test).
- **Auth, Profile & Share:** `AuthModal.jsx`, `ProfileModal/ProfileModal.jsx`, `share/index.js`.
- **Onboarding (Block 2.0, `features/onboarding/`):** `model/useOnboarding.js` (4 atomic steps, `mode` drives residence `same_city` | `same_country` | `different_country`); UI `OnboardingModal.jsx`, `OnboardingStep1.jsx`, `OnboardingStep2.jsx`, `OnboardingStep3.jsx`, `OnboardingStep4.jsx`. Shared helpers: `@shared/ui/components/CityAutocompleteInput.jsx` (single geocoding consumer, 300ms debounce), `@shared/ui/components/CountrySearchSelect.jsx`, `@shared/lib/geo/geoIdentity.js`, `@shared/api/services/mapboxGeocoding.js`. City record contract `{ name, coordinates: [lng, lat], countryCode }` (read via `normalizeCity`).

### 4.4. Widgets Layer (`src/widgets/`)
- **Navigation & HUD:** `Header.jsx`, `MobileTopBar.jsx`, `MapFloatingHud.jsx`, `AvatarButton.jsx`, `Sidebar.jsx`, `UserMenuBottomSheet.jsx`.
- **Grids & Stats:** `TripGrid.jsx`, `TripCard.jsx`, `TravelStatsWidget.jsx`.

### 4.5. Pages Layer (`src/pages/`)
- **Dashboard:** `DashboardPage.jsx`, `WelcomeBento.jsx`, `BentoTripGrid.jsx`, `EmptyDashboardState.jsx`, `bentoGridUtils.js`.
- **Trips:** `TripsPage.jsx`, `TripCommandBar.jsx`, `GhostEmptyState.jsx`, `WishlistView.jsx`, `WishlistCountryCard.jsx`, `EmptyWishlistState.jsx`.
- **Landing:** `LandingPage.jsx`, `HeroSection.jsx`, `InteractiveCardStack.jsx`, `BentoFeatures.jsx`, `NavBar.jsx`, `Footer.jsx`, `mapLandingMockTripToCard.js`.
- **Settings & Legal:** `SettingsPage.jsx`, `LegalPage.jsx`.

### 4.6. Shared Layer (`src/shared/`)
- **API & Firebase:** `mapboxGeocoding.js`, `weatherService.js`, `galeriaService.js`, `firebase/index.js`.
- **Config & Styles:** `featureFlags.js`, `theme.js`, `styles/index.css`, `styles/mobile-polish.css`.
- **Geo & Utils:** `mapRoutes.js`, `mapLanguage.js`, `mapBounds.js`, `placeFeature.js`, `viajeUtils.js`, `countryUtils.js`, `countryI18n.js`, `imageUtils.js`, `shareUtils.js`, `numberUtils.js`, `conquestTheme.js`, `wishlist/wishlistUtils.js`, `cn.js`, `logger.js`.
- **Hooks:** `useActiveParada`, `useAppShellComposition`, `useAppViewGuards`, `useDocumentTitle`, `useGaleriaViaje`, `useLugarSelectionDraft`, `useOperationalFlags`, `useViajeCrudHandlers`, `useWindowSize`.
- **Shared UI:** `EmptyState.jsx` (unified empty state, `max-w-[420px]`, tones accent/teal/charcoal; `EmptyStateCard.jsx` still used only by `CountryEmblemGrid.jsx:169`), `BottomSheet/*`, `ConfirmModal/*`, `ErrorBoundary/*`, `GalleryGrid.jsx`, `GalleryUploader.jsx`, `StoryExportTemplate.jsx`, `ShareStoryButton.jsx`, `WorldMapSVG.jsx`, `DocumentaryFlagHero.jsx`, `DashboardSkeleton.jsx`, `Skeletons.jsx`, `PageLoader.jsx`, `PortalDropdown`, `InfoTooltip.jsx`, `OfflineBanner/*`, `PWAUpdatePrompt/*`, `ReadOnlyModeBanner.jsx`, `OperationalMapFallback.jsx`, `MaintenanceScreen.jsx`, `CountrySearchSelect.jsx`, `CityAutocompleteInput.jsx`, `brand/BrandLogo.jsx`, `brand/BrandIsotype.jsx`, `legal/LegalDocumentViewer.jsx`.
- **Dev Tooling (`src/shared/dev/`, gated by `ENABLE_DEV_TOOLS` = `import.meta.env.DEV`):** `ui/DevFloatingMenu.jsx`, `ui/DevLaunchDock.jsx`, `ui/DevSeedControls.jsx`, `seedDevData.js`, `devMenuState.js`, `devGamificationOverride.js`, `ensureDevSession.js`, `mockRichTrips.js`, `mockTravelerData.js`.

---

## 🚨 5. EMERGENCY RUNBOOK (UNIFIED KILL SWITCH)

### 5.1 Operational Levels (0–4)
- **Level 0 — Normal:** All systems active (Geocoding ON, Mapbox WebGL ON, Firebase writes ON).
- **Level 1 — Soft Kill:** Geocoding OFF (City search calls to Mapbox Geocoding blocked).
- **Level 2 — Hard Kill:** Mapbox WebGL OFF (Interactive maps replaced by `OperationalMapFallback.jsx`).
- **Level 3 — Read-Only:** Firebase writes OFF for mutations (`ReadOnlyModeBanner.jsx` active; save/add/delete/upload blocked).
- **Level 4 — Blackout:** Full app blackout. Router intercepts routes and displays `MaintenanceScreen.jsx`.

### 5.2 Firestore Control Plane & Founder Recovery
- **Document Path:** `system/operational_flags` (`level`: 0–4, `app_readonly_mode`: bool, `app_maintenance_mode`: bool). Driven by singleton listener `useOperationalFlags`. Files: `src/features/admin-controls/api/operationalFlagsRepository.js`, `model/operationalLevels.js`, `ui/OperationalControlsSection.jsx`.
- **Founder UIDs (`VITE_FOUNDER_UID`):** Staging `8qWhUsYQBXO3bCiMXen8qiIYAUA2`; Production `9dyI5iXXJRSTwO350Vnv3utZff52`. *(Operational identifiers; `firestore.rules` also carries a founder allowlist. Do not add personal commentary.)*
- **Level 4 Escape Hatch:** In Blackout mode, if the logged-in UID matches `VITE_FOUNDER_UID`, `MaintenanceScreen.jsx` renders `OperationalControlsSection.jsx` directly so the founder can lower the level back to `0`.
- **Deployment Guardrail:** Never deploy kill-switch changes with hosting-only deploys. Always use `npm run deploy:staging` or `npm run deploy:prod`.

### 5.3 Permission Failure Quick Check
If `Missing or insufficient permissions` appears while changing operational level:
1. Confirm logged-in UID matches `VITE_FOUNDER_UID` for the active environment.
2. Confirm latest Firestore security rules were deployed to that project.
3. Retry the operation from Settings or the Maintenance escape hatch.

---

## 🚀 6. VERSIONING, PWA CACHE & GIT RELEASE PROTOCOL

### 6.1 Semantic Versioning & Single Source of Truth (SSOT)
- **Authority:** `package.json` is the ONLY source of truth for versioning. Never hardcode version strings.
- **Build-Time Injection:** Vite injects `__APP_VERSION__` via `define`. Displayed in `SettingsPage.jsx` footer as `"App Version • v{version}"`.
- **PWA Cache Sync:** Workbox caches are versioned; on version bump the Service Worker invalidates stale caches and prompts via `PWAUpdatePrompt.jsx`.

### 6.2 AI Agent Git Workflow & Release-Please Automation
Google's **`release-please`** bot automates version bumps, changelogs and tags on `main`.
1. **Branching Mandate:** NEVER work directly on `main`; use atomic branches (`feat/*`, `fix/*`, `perf/*`, `chore/*`).
2. **Conventional Commits:** `feat(scope)` → MINOR, `fix(scope)` → PATCH, `feat!:`/`fix!:` → MAJOR, others → maintenance. One logical change per commit.
3. **Strict Prohibitions for AI Agents:** ❌ never edit `version` in `package.json`; ❌ never create/push git tags; ❌ never merge to `main` (the Director reviews PRs and squash-merges). The agent also never runs `git commit/push/merge/rebase/reset/checkout` (manual Git; only read-only commands plus an explicitly authorized `git rm`).

---

## 🧩 7. STACK, TYPING & VERIFIED VERSIONS
- **UI:** React `^19.2.0`, react-dom `^19.2.0`, react-router-dom `^6.30.3`.
- **Build:** Vite (`npm:rolldown-vite@7.2.5`), `@vitejs/plugin-react ^5.1.1`, `vite-plugin-pwa ^1.2.0`.
- **Styling:** Tailwind CSS v4 (`tailwindcss ^4.2.4` + `@tailwindcss/postcss ^4.2.4`), CSS-first `@import "tailwindcss";` bridged via `@config` to `tailwind.config.js` (tokens from `theme.js`).
- **Backend:** Firebase `^12.8.0` (Auth, Firestore, Storage).
- **Maps:** `mapbox-gl ^3.18.1`, `react-map-gl ^7.1.7`, `d3-geo ^3.1.1`, `topojson-client ^3.1.0`.
- **Motion:** `framer-motion ^12.29.2`.
- **i18n:** `i18next ^25.8.14`, `react-i18next ^16.5.6` (13 JSON namespaces `es`/`en`).
- **Icons:** `lucide-react ^0.563.0`.
- **Validation:** `zod ^4.3.6` (boundary validation) + JSDoc.
- **Testing:** Vitest `^4.0.18`, `@playwright/test ^1.41.1`, Testing Library, `@firebase/rules-unit-testing ^5.0.0`.
- **Language:** **JS/JSX + JSDoc + Zod — NO TypeScript migration** (no `.ts`/`.tsx`, no `tsconfig`).
- **Repo scale:** **434** tracked files, **66** test/spec files.

---

## 🎚️ 8. FEATURE FLAGS & FREE-BETA CONTRACT
Snapshot matching `src/shared/config/featureFlags.js` (verbatim):

| Export | Value | Notes |
| :--- | :---: | :--- |
| `ENABLE_IMMERSIVE_VIEWER` | `VITE_E2E_ENABLE_IMMERSIVE_VIEWER` | E2E-gated |
| `ENABLE_DOCUMENTARY_VIEWER` | `true` | Canonical viewer `/trips/:id` |
| `ENABLE_INVITATIONS` | `VITE_E2E_ENABLE_INVITATIONS` | E2E-gated |
| `ENABLE_GAMIFICATION` | `true` | Gamification 2.0 / Hub |
| `ENABLE_WEATHER_API` | `false` | Weather API off |
| `ENABLE_ONBOARDING` | `true` | Onboarding |
| `ENABLE_TRIPS_LIST_VIEW` | `true` | List view + filters |
| `ENABLE_TRAVEL_STATS` | `true` | Deep stats |
| `ENABLE_WISHLIST` | `true` | Wishlist / Bucket List |
| `ENABLE_MONETIZATION` | `false` | **Frozen (Hobby / 100% Free)** |
| `ENABLE_DEV_TOOLS` | `import.meta.env.DEV` | Dev-only |

`ENABLE_WISHLIST` and `ENABLE_MONETIZATION` are both standalone exports and members of the `FEATURE_FLAGS` object.

**Free-beta UI contract:** While `ENABLE_MONETIZATION = false`, there must be **NO** `"Próximamente"` payment banners, disabled purchase buttons, or locked paywalls (`Keeptrip Pro` / `Trip Pass`). Do not wire payment gateways, subscriptions, ads, or affiliate links.

---

## 🏅 9. GAMIFICATION 2.0 (BLOCK 3.1)
- **195** UN sovereign country emblems rendered as GIS 3D emblems, generated at build-time by `scripts/build-country-emblems.mjs` into `countryEmblemsCatalog.json` (Natural Earth + OSM microstates, `d3-geo` Mercator fit-extent).
- **53** badges in `achievementDefinitions.js` with **dual architecture** (`milestone` one-off + `tiered` 4-step), tiers bronze→diamond, XP rewards, legacy badge ID preservation.
- **Conquest Color** Level-3 perk: `@shared/lib/utils/conquestTheme.js` exposes `CONQUEST_COLOR_THEMES`, `resolveConquestColor`, `CONQUEST_COLOR_UNLOCK_LEVEL/XP`, `isConquestColorUnlocked`; consumed by `travelerLevel.js` and `useAchievements.js`.
- Traveler Hub lives at `/hub` (enabled when `ENABLE_TRAVEL_STATS || ENABLE_GAMIFICATION`).

---

## 🛡️ 10. SECURITY RULES (VERIFIED ON DISK)

### `firestore.rules` (rules_version = '2')
- `system/operational_flags`: read public; write only for the founder allowlist.
- `usuarios/{userId}`: read/write only for the owner (`request.auth.uid == userId`).
- `usuarios/{userId}/viajes/{viajeId}`: read if owner OR `sharedWith` includes the UID OR an accepted invitation exists; create only by the owner (with `ownerId == auth.uid`); delete only the owner; update by the owner OR (shared collaborator changing only `sharedWith`). Nested trip collections follow parent access.
- `invitations/{invId}`: create if authenticated; read/update/delete if authenticated and the ID matches the UID suffix or the user is inviter/invitee.
- `paises_info/{paisCode}`: read if authenticated.
- Default catch-all: **deny**.

### `storage.rules` (rules_version = '2')
- Default: deny all except explicit paths.
- `usuarios/{userId}/**`: **owner-only** — read, create/update and delete restricted to the owner; uploads must be `image/*` and ≤ 5 MB.
- `curated/**`: publicly readable; writable only by a curation admin (Firestore `admins/{uid}`) and must be a valid image.

---

## 🌍 11. ENVIRONMENTS
- **Local:** Firebase Emulators (Auth / Firestore / Storage) — `VITE_USE_EMULATORS=true`.
- **Staging:** `keeptrip-app-staging` (real Firebase, persistent data) — `npm run dev:staging`.
- **Default / prod:** `keeptrip-app-b06b3`. See `docs/flujo-entornos.md`.

---

## ✍️ 12. BRAND & COPY GUARDRAILS
- **Forbidden user-facing copy:** `"Bitácora"`, `"Pasaporte"`, `"Sellos"`.
- **Use instead:** `"Viajes / Historias / Aventuras"`, `"Traveler Hub / Perfil"`, `"Emblemas / Insignias / Logros"`, neutral Spanish "tú" (*Claridad Evocativa*).
- The legacy internal folder `src/assets/sellos/` is an internal path and MUST NOT be renamed during unrelated tasks (the ban applies to user-facing copy, not historical file paths).

---

## 🎨 13. VISUAL TOKENS SUMMARY (cross-ref `docs/Sistema_Visual_Base_Keeptrip.md`)
- `#FF6B35` (Atomic Tangerine, CTA), `#45B0A8` (Muted Teal), `#2C3E50` (Charcoal Blue), `#F8FAFC` (Slate 50 bg), `#FFFFFF` (surface), `#E2E8F0` (borders).
- Glassmorphism (`backdrop-filter: blur(12px)`) strictly on fixed floating bars only.
- No Serif fonts: `Plus Jakarta Sans` (headings), `Inter` (body), `JetBrains Mono` (metrics).

---

## 🧹 14. ESLINT BASELINE & VERIFICATION
- ESLint is **`0 errors / 0 warnings`** repo-wide on `chore/a4-polish-verify-and-lint` (Etapa A.4). Keep it there: verify scoped edits with targeted `npx eslint <changed-files>` + `npm run build`. Known JSX blind spot: `varsIgnorePattern: '^[A-Z_]'` ignores `const Icon` but not destructured `({ Icon }) => …` params — hoist to `const` (tooling fix queued for **A.5c Wave 2**).
- **`npm run verify`** is active (`"verify": "node scripts/verify.mjs"`, A.4e): 4/4 checks — (1) ESLint `0/0`, (2) dynamic 13-namespace `es`/`en` leaf-key parity incl. `_one`/`_other`, (3) anti-copy scan (minimal documented allowlist: `src/assets/sellos/`, dead-code `LevelUpModal.jsx`, two exact internal nav-item IDs in `Sidebar.jsx:51,316`), (4) deep-relative-import scan (8 `file::specifier` entries). `npm run build` and `npm run test:unit` stay separate gates.

---

## 🔗 15. RELATED DOCUMENTATION
- `.clinerules`, `CLAUDE.md`, `README.md`
- `docs/FEATURE_STATUS.md`, `docs/flujo-entornos.md`
- `docs/Sistema_Visual_Base_Keeptrip.md`, `docs/guia_de_marca_y_tono_de_voz.md`
- `docs/Unified Kill Switch & Cost-Security Architecture.md`
- `memory-bank/` — persistent repo context (6 files)
