# Keeptrip — System Patterns

> Architecture, data invariants, cost-safety and visual rules. See `projectbrief.md`, `productContext.md`, `.clinerules` and `docs/AI_AGENT_CONTEXT.md`.

## 1. Feature-Sliced Design (FSD)
- Layers: `app` → `pages` → `widgets` → `features` → `entities` → `shared` (strict one-way flow).
- Mandatory aliases: `@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared`.
- No upward imports; deep relative imports (`../../..`) are forbidden. No cross-imports between features.

## 2. Data access & validation
- **Repository pattern:** UI never calls Firestore directly (e.g., `features/viajes/api/viajesRepository.js`, `features/invitations/api/invitationsService.js`, `features/admin-controls/api/operationalFlagsRepository.js`).
- **Zod boundary validation:** `src/entities/viajes/model/viajeSchema.js` (trips, stops, photos) + JSDoc.

## 3. Verified data model & invariants
- `usuarios/{uid}` — profile, onboarding, wishlist, conquest color.
- `usuarios/{uid}/viajes/{viajeId}`:
  - Sharing field is **`sharedWith`** (array of accepted UIDs). **No `collaborators` field exists.**
  - `companions[]` holds **invitation chips** (objects with `userId` + `status: pending|accepted`) — a separate concern from `sharedWith`.
  - **No trip-level `status` field** in `ViajeSchema`.
  - `paradas` and `fotos` are **sub-collections**, not inline arrays.
- ⚠️ **Owner field discrepancy (open):** `ViajeSchema` models the owner as **`userId`**; `firestore.rules` `create` guard checks **`request.resource.data.ownerId`**. `viajesRepository.js` does **not** inject `ownerId` — it scopes writes by the `usuarios/{userId}` path and writes the payload as-is, and `sanitizeStopPayload` explicitly *strips* `ownerId` from stops. Treat `userId` vs `ownerId` as an **unverified/open discrepancy**; verify the create path before relying on the rule.
- ⚠️ `storage.rules`: `usuarios/{userId}/**` is **owner-only** (read/write/delete). This blocks co-author media (Block 3.3) and public share links (Block 3.4) until the rules are updated.

### 3.1 Invitations & sharing flow
- `invitations/{invId}` (id pattern `{viajeId}_{uid}`): create if authenticated; read/update/delete by inviter or invitee.
- On acceptance, the invitee's UID is added to the trip's **`sharedWith`**, which the `viajes` rules already honour for read access.
- `companions[]` on the trip carries the invitation-chip display data; it is never the security boundary.

## 4. Unified Kill Switch (L0–L4)
- Control plane: `system/operational_flags` (`level`, `app_readonly_mode`, `app_maintenance_mode`) via `operationalFlagsRepository.js` + `operationalLevels.js` + `OperationalControlsSection.jsx`.
- Defensive UI: `ReadOnlyModeBanner`, `MaintenanceScreen`, `OperationalMapFallback`; founder escape hatch from Level 4.
- L0 normal · L1 geocoding off · L2 Mapbox WebGL off · L3 read-only writes · L4 full blackout.

## 5. Cost-safe Firebase / Mapbox patterns
- **Zero N+1 writes:** dirty-checking diffs + `writeBatch`; never write inside loops.
- `onSnapshot` deps must be stable primitives (e.g., `user.uid`); no unapproved `includeMetadataChanges`.
- Singleton in-memory caching + in-flight dedup for geocoding/weather.
- Interaction-based lazy loading for `mapbox-gl`; unmount WebGL canvases and memoize map props (no churn).
- Virtualize long lists (`content-visibility: auto`) to keep 60fps scroll.

## 6. Visual System v2.0 (summary)
- Colors: `#FF6B35` (CTA), `#45B0A8`, `#2C3E50`, `#F8FAFC` (bg), `#FFFFFF` (surface), `#E2E8F0` (border).
- Type: `Plus Jakarta Sans` / `Inter` / `JetBrains Mono`. **No Serif.** 8px grid (4px micro-only).
- Official shadow `0 4px 20px rgba(0,0,0,0.07)`; glassmorphism `blur(12px)` **only** on fixed floating bars.
- Fluid containers: `min(100%, 400px)` per `docs/Sistema_Visual_Base_Keeptrip.md` — reconcile the `420px` value in `.clinerules` §5 later (documentation-only discrepancy).
- Touch ≥ 44×44px; `active:scale-[0.98]`; `lucide-react` `strokeWidth={2}`; `CountryEmblem3D` for country emblems.
- `<EmptyState />` metaphors: **Globe** = "Sin Viajes" (aspirational), **Telescope** = "Sin resultados de búsqueda" (exploration). `/map` shows the Wishlist empty state when the traveler only has wishlist entries.

### 6.1 Design tokens (`src/shared/config/theme.js`)
- `RADIUS`: xs 4 · sm 8 · md 12 · lg 16 · xl 24 · 2xl 32 · full 9999.
- `SPACING`: 4 / 8 / 16 / 24 / 32 / 48 / 64 (8px grid; 4px exceptions).
- `GLASS`: `blur(12px)`; `BUTTONS.primary`: Tangerine gradient pill, `minHeight: 44px`; `Z_INDEX`: toast 30000, celebration 20000.

## 7. JPS — Web & Data Studio workflow
- **Plan → Audit → Act**; atomic batches of **3–5 files**; **Context Pinning** (explicit paths); **Zero-Truncation** (complete files, no `// ... existing code`).
- Brief 3–4 line executive summary before and after.
- **Manual Git only:** the agent never runs `commit/push/merge/rebase/reset/checkout` and never touches `main`.

## 8. Testing & verification strategy
- Targeted single-file tests only: `npx vitest run <file>` (never full suites while scoping); ~60 test/spec files in the repo.
- Shared stubs live in `__mocks__/` (framer-motion, lucide-react) to avoid OOM.
- Playwright E2E only when explicitly commanded; verify edits with `npx eslint <changed-files>` + `npm run build`.
- `npm run verify` is planned for **Etapa A.4** (not yet implemented).

## 9. Related documents
- Siblings: `projectbrief.md`, `productContext.md`, `techContext.md`, `activeContext.md`, `progress.md`.
- `.clinerules`, `docs/AI_AGENT_CONTEXT.md`, `docs/Sistema_Visual_Base_Keeptrip.md`, `docs/Unified Kill Switch & Cost-Security Architecture.md`.
