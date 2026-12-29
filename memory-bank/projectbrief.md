# Keeptrip — Project Brief

> **Identity:** Keeptrip — *Archivo Digital Moderno de Viajes* (Modern Digital Travel Archive) — a premium, mobile-first **Progressive Web App (PWA)**, `v1.1.0`.
> **Memory-bank role:** High-signal product/architecture memory for AI agents. Siblings: `productContext.md`, `systemPatterns.md`, `techContext.md`, `activeContext.md`, `progress.md` *(the last three land in Sub-batch A.1c-2)*.

## 1. What Keeptrip is
An emotional **travel archive and personal map** where travelers capture routes, stops, photos, feelings and achievements as enduring stories — not a cold spreadsheet trip planner and not an ephemeral social feed.

## 2. Core value proposition
- Turn trips into a durable, beautiful **Modern Digital Archive** that grows into a personal legacy.
- A living **cartographic identity** (country emblems, conquest color, explored map).
- Organized, visual and owned by the traveler — data stays in their account.

## 3. Product mode
- **Hobby / 100% Free validation mode** — `ENABLE_MONETIZATION = false` until explicit product sign-off (see `src/shared/config/featureFlags.js`).
- Cost-safety first: the **Unified Kill Switch (L0–L4)** and strict Firebase/Mapbox cost guardrails are hard requirements.
- **Privacy posture:** content stays in the traveler's own account; Storage is owner-scoped.

## 4. Product principles
- **Durable over disposable:** an archive that outlives the trip.
- **Traveler-owned:** data lives in the traveler's account with owner-scoped access.
- **Visual & emotional:** maps, emblems and stories over tables of rows.
- **Mobile-first:** one-hand ergonomics, 44px targets, zero horizontal scroll.
- **Cost-safe by default:** every feature must respect Firebase/Mapbox budgets.

## 5. Target users (personas)
Mateo & Valeria — frequent travelers / digital nomads who want routes, photos, feelings and milestones centralized (personas referenced in `docs/Sistema_Visual_Base_Keeptrip.md`).

## 6. Explicit non-goals
- ❌ **No TypeScript migration** — stay JS/JSX + JSDoc + Zod.
- ❌ **No payment gateways, ads or paywalls** while monetization is frozen.
- ❌ **No vintage paper-diary / ink-stamp aesthetic** (no serif, no "journal" look).
- ❌ **No ephemeral social feed** — Keeptrip is an archive, not a timeline to scroll away.

## 7. Mobile direction
- **Capacitor** is the recommended cross-platform mobile wrapper: **Android first** (free / Google Play), future iOS.
- PWA remains the web delivery; Capacitor wraps the same bundle for native distribution.

## 8. Scope of v1.1.0 (boundary)
- **In:** onboarding, editor (3 tabs), Documentary viewer, 5D archive, wishlist, Gamification 2.0 (Block 3.1), i18n `es`/`en`.
- **Out (now):** monetization / Pro tiers, public share tokens, co-authoring media, native store packaging (planned for Etapa D).

## 9. Related documents
- Siblings: `productContext.md`, `systemPatterns.md`, `techContext.md`, `activeContext.md`, `progress.md`.
- Repo: `.clinerules`, `README.md`, `docs/FEATURE_STATUS.md`, `docs/AI_AGENT_CONTEXT.md`.

## 10. Getting started
- New contributors: read `README.md` for setup, then `.clinerules` for rules, then this `memory-bank/` for context.
- Versioning is owned by `package.json` (details in `techContext.md`, Sub-batch A.1c-2).
