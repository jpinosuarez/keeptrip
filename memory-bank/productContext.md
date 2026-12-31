# Keeptrip — Product Context

> Product behavior, journeys, tone and gamification. See `projectbrief.md` (why), `systemPatterns.md` (how) and `docs/FEATURE_STATUS.md` (status).

## 1. Problem & solution
Travelers accumulate scattered photos, notes and memories with no coherent, enduring home. Keeptrip gives them an **organized, visual, enduring travel archive** with a personal map — emotional and owned, not ephemeral social media and not a spreadsheet.

## 2. Core journeys

### 2.1 Onboarding — "Tus Raíces y Tu Base"
- 4-step onboarding (origin country/city → residence → summary) that seeds the traveler's **geo identity**.
- Powers **domestic trips** (hometown hero) and renders **birth-country / residence-country pins** on the map.
- New trip drafts default their location from residence → birth → `ES`.

### 2.2 Trip Editor → Documentary Viewer
- Editor with **3 tabs** (details / stops / gallery), a **micro-chronicle per stop** (headline + note + relato + POIs + vibes) and a photo flow (cover + gallery).
- Saved trips open the canonical **Documentary Scrollytelling Viewer** at `/trips/:id`.

### 2.3 Archive & Wishlist
- **5D Archive**: Grid + List views with filters (`/trips`).
- **Wishlist / Bucket List** for dreamed countries/cities, surfaced on `/map` (dedicated empty-state rule applies).

### 2.4 Gamification 2.0 (Block 3.1)
- **195** UN sovereign **GIS 3D country emblems** (`countryEmblemsCatalog.json`) + **53 dual badges** (`milestone` + `tiered`).
- **8 country-based tiers** — `TRAVELER_LEVELS`: Soñador(0) · Turista Local(1) · Explorador(4) · Trotamundos(11) · Nómada Global(26) · Leyenda(51) · Viajero del Mundo(101) · Mítico(201).
- **5 XP-based perk levels** — `LEVEL_PERKS`: L1 `0` · L2 `1001` · L3 `3001` · L4 `7001` · L5 `15001` XP. **Conquest Color** (5 map themes) unlocks at **L3 / 3001 XP**; the Master emblem unlocks at **L5 / 15001 XP**.
- **XP formula** (`calculateTotalXP`, verified): `countries*100 + trips*50 + stops*20 + achievements*150`, plus **+50 `ONBOARDING_XP_BONUS` only when `hasCompletedOnboarding` is true**.

### 2.5 Stories & sharing
- The micro-chronicle + photo flow feed the Documentary viewer and a shareable story deck.
- The celebration queue / level-up modals reward milestones without blocking the flow.

### 2.6 Dashboard & map overview
- Bento dashboard (`WelcomeBento` + `BentoTripGrid` + `TravelStatsWidget`) with a dedicated empty-dashboard state.
- `HomeMap` opens focused on the base city while the archive is empty; with ≥1 trip it restores the fixed world framing.
- Grand stats + country emblems feed the **Traveler Hub** at `/hub`.

## 3. Brand tone & UX glossary
- Voice: "The Prepared and Enthusiastic Travel Companion" — casual, warm, **Claridad Evocativa** (clear instructions wrapped in travel context), neutral Spanish **"tú"**.
- ❌ Forbidden user-facing: **"Bitácora"**, **"Pasaporte"**, **"Sellos"** (also "Formulario", "Usuario", "Sistema/Aplicación").
- ✅ Approved: **"Viajes / Historias / Aventuras"**, **"Traveler Hub / Perfil"**, **"Emblemas / Insignias / Logros"**, "Ruta / Destino / Parada".
- Legacy internal path `src/assets/sellos/` is untouched (the ban is on user-facing copy only).

## 4. Free-beta UI contract
While `ENABLE_MONETIZATION = false`: **no** `"Próximamente"` payment banners, **no** disabled purchase buttons, **no** locked paywalls (`Keeptrip Pro` / `Trip Pass`). Do not wire payment gateways, ads or affiliate links.

## 5. Success signals (qualitative)
- Travelers keep logging trips over time (retention, not one-off use).
- Stories get shared/exported (story deck, viewer).
- Emblems/badges create a sense of progress and return visits.
- Wishlist entries turn into future real trips.

## 6. Accessibility & mobile ergonomics
- Touch targets ≥ 44×44px; primary CTAs `min-width: 240px`.
- `active:scale-[0.98]` tactile feedback; no horizontal scroll at 360–414px.
- Fluid containers `min(100%, 420px)`; iOS safe-area insets respected.
- Multilingual `es`/`en` (13 namespaces) via `useTranslation()`.

## 7. Related documents
- Siblings: `projectbrief.md`, `systemPatterns.md`, `techContext.md`, `activeContext.md`, `progress.md`.
- `docs/FEATURE_STATUS.md`, `docs/guia_de_marca_y_tono_de_voz.md`, `docs/Sistema_Visual_Base_Keeptrip.md`.
