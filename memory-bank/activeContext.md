# Keeptrip — Active Context

## 0. Quick Resume Snapshot
- **Last closed merged milestones:** Etapa **A.1** (squash `e416a51`, PR #90) + **fix/ci-java-25** (`4e2406b`, PR #91) — merged to `main` on **2026-12-29** — plus **Etapa A.2** (squash `cc6a862`, PR #92, merged **30/12/2026**, deployed to Staging & Production).
- **Active branch:** `fix/edicion-modal-cancel` — A.3-1 committed as `22962eb`; A.3-2 (this refresh) covers `activeContext.md` + `progress.md` + `docs/FEATURE_STATUS.md`. Pending: PR + squash-merge to `main`.
- **Key active decision:** monetization stays frozen (`ENABLE_MONETIZATION = false`) — Hobby / 100% Free validation mode until explicit product sign-off. The A.2 auth-settle fix is merged and deployed; the A.3 legacy-editor Cancel fix is validated at the unit level (`EdicionModal.test.jsx` 6/6).
- **Exact next step:** open the PR and squash-merge A.3, then **Etapa A.3b** (achievement celebration modal: overflow/close + seen-once persistence) → **Etapa A.4** → **A.5** (DX tools audit) → **A.5b** (manual Git hygiene) → Etapa B / Block 3.2. Watch item: confirm `browserLocalPersistence` on iOS Safari / installed PWA.

## 1. Where we are
- **Etapa A.1 merged** into `main` as `e416a51` (#90): repo hygiene, rules/docs alignment, and the `memory-bank/` set (6 files: `projectbrief.md`, `productContext.md`, `systemPatterns.md`, `techContext.md`, `activeContext.md`, `progress.md`).
- **`fix/ci-java-25` merged** as `4e2406b` (#91): `actions/setup-java@v6` (Temurin JDK 25) + pinned `firebase-tools@16.0.1`.
- **Etapa A.2 merged** as `cc6a862` (#92) on **30/12/2026** (pre-squash A.2a = `356e88c`; branch `fix/auth-context-session-logouts` deleted; deployed to **Staging & Production**). Cold-start settle race fixed in `AuthContext.jsx` (`authSeqRef` + bounded cancellable `authStateReady()` wait), `keeptrip_has_session` cleared only on clean signed-out resolution, `lastProfileUidRef` reset, non-destructive profile hydration (skips `setDoc` when `getDoc` fails).
- **Etapa A.3 on `fix/edicion-modal-cancel`:** A.3-1 committed as `22962eb` (legacy `EdicionModal.jsx` Cancel contract); A.3-2 is this docs-only refresh.
- **Scale (verified):** **427** tracked files, **62** test/spec files (`test` + `spec`, incl. e2e). `npm run test:unit` at A.2a: **52/52 test files, 439 passed / 1 skipped**; A.3-1 targeted suites green (`EdicionModal.test.jsx` 6/6, `EditorFocusPanel.test.jsx` 10 passed | 1 skipped); `npm run build` green.

### 1.1 What changed this pass (A.3-2)
- Docs-only: recorded the real A.2 squash-merge SHA (`cc6a862`, #92) and the A.3-1 SHA (`22962eb`), refreshed `activeContext.md` + `progress.md` + `docs/FEATURE_STATUS.md`, and added the A.3b / A.5 / A.5b roadmap blocks. No `src/` changes in this pass.

## 2. Recent decisions (real SHAs)
- `e416a51` **A.1 (squash, #90):** repo hygiene + rules/docs alignment + `memory-bank/`. The pre-squash local sub-batch SHAs (`58db46c`, `b8f5f13`, `55f3254`, `73b5b97`, `fdc888f`) collapsed into this single squash commit.
- `4e2406b` **fix/ci-java-25 (#91):** `actions/setup-java@v6` (Temurin JDK 25) + pinned `firebase-tools@16.0.1`.
- `cc6a862` **A.2 (squash, #92, 30/12/2026):** auth cold-start settle race guard (`authSeqRef` + bounded cancellable `authStateReady()`/poll wait), `keeptrip_has_session` cleared only on clean signed-out resolution, `lastProfileUidRef` reset, non-destructive profile hydration (skips `setDoc` when `getDoc` fails). `AuthContext.test.jsx` (10 tests); `52/52` unit files (`439 passed / 1 skipped`); local & Staging smoke validated (Kill Switch visible/working in Staging); deployed to Staging & Production.
- `22962eb` **A.3-1 (legacy editor Cancel):** single-owner `handleCancel` (`isClosingRef`, reset on `[viaje?.id]`, no pre-unmount state wipe, Escape/backdrop/Cancel unified), `if (!viaje) return null` guard, `type="button"` + `data-testid` on footer/tab buttons, and 6 pre-existing `no-undef` fixes (`formData` → `headerFormData` in `EdicionParadasSection` props). New `EdicionModal.test.jsx` (6/6 passing); targeted ESLint `0/0`; `npm run build` green.
- `356e88c` **A.2a (auth settle):**
  - Replaced the fixed `setTimeout(1200)` cold-start heuristic with a **sequence-token commit guard** + **cancellable bounded `authStateReady()`/poll settle-wait**, so a stale transient `null` can never overwrite a rehydrated session.
  - `keeptrip_has_session` is cleared only when `authStateReady()` resolves cleanly with no user (never when it throws); `lastProfileUidRef` resets on both `logout()` and the signed-out path.
  - Profile Firestore IO moved **out of the auth listener** into a primitive-deps, non-destructive effect (`setDoc` skipped when `getDoc` fails → no clobbering of custom `displayName`/`photoURL`; offline boots keep the onboarding hint).
  - New `src/app/providers/__tests__/AuthContext.test.jsx` (10 tests). Targeted ESLint clean; `npm run build` green.
  - Safety check on `src/shared/firebase/index.js`: `clearStaleEmulatorAuthState()` / `signOut(auth)` are gated by `if (isEmulator && authOriginChanged)`; `setPersistence(auth, browserLocalPersistence)` stays a non-blocking deterministic pin — no Staging/Prod persistence race; file untouched.

## 3. Paused & frozen
- **Block 3.2** (*On This Day* / Memory Capsule): paused; WIP saved on `feat/on-this-day-memories`.
- **Monetization (Blocks 4.1–4.2):** frozen (`ENABLE_MONETIZATION = false`). No paywalls/ads.

## 4. Open risks & technical debt
- **`AuthContext.jsx` session logouts:** resolved — A.2 squash-merged as `cc6a862` (#92) and deployed to Staging & Production (30/12/2026). Watch item: `browserLocalPersistence` retention on iOS Safari / installed PWA.
- **`userId` (schema) vs `ownerId` (rules create-guard):** `firestore.rules` create guard requires `request.resource.data.ownerId == request.auth.uid`; `viajeSchema.js` still exposes `userId`. `useViajes.js` writes `ownerId = usuario.uid` on creation (create payload, `viajeParaDb`, and the optimistic trip), so writes from that hook satisfy the rules guard. The schema/rules naming mismatch remains tracked for reconciliation **outside** A.2.
- **`storage.rules` owner-only** on `usuarios/{userId}/**` — blocks Blocks 3.3 (co-author media) & 3.4 (public share links).
- **Fluid width drift:** `min(100%, 400px)` in `docs/Sistema_Visual_Base_Keeptrip.md` vs `420px` in `.clinerules` §5.
- **ESLint baseline:** the prior debt measured `37` errors / `7` warnings; A.3-1 fixed the 6 `no-undef` errors in `EdicionModal.jsx`. Re-measure the full `npm run lint` total in Etapa A.4 (do not assume an unverified new count).
- **Legacy `EdicionModal.jsx`:** unmounted in production `src/` (only `AppModalsManager.jsx:184` comment + `VisorViaje.test.jsx:140` mock). The live URL-driven editor `EditorFocusPanel.jsx` was confirmed closing cleanly on the first click in Staging (30/12/2026). Candidate for deprecation/removal after moving the `VisorViaje.test.jsx` mock off its path.
- **`firebase-tools`** tracked for an optional move to `devDependencies` (not urgent).
- **`browserLocalPersistence` on mobile PWA:** watchpoint during smoke tests (iOS Safari / installed PWA storage retention).

## 5. Queued product/UX items (A.3–A.5b)
- **A.3 (in progress):** legacy `EdicionModal.jsx` Cancel contract — A.3-1 `22962eb`, A.3-2 docs refresh; pending PR + squash-merge.
- **A.3b (P1 — next after A.3, before A.4):** achievement celebration modal (`CelebrationQueue.jsx` / `LevelUpModal.jsx` / `useAchievements.js`) — vertical overflow with no scroll or accessible close on multiple simultaneous unlocks (`max-h-[90vh]`, sticky header/close, internal `overflow-y-auto`) plus reappearance on every reload of a persisted session (confirmed locally and in Staging on 30/12/2026; add *seen-once* persistence per `uid`).
- **A.4:** unified `<EmptyState />` + `/map` Wishlist-only empty state + `/trips` filter-bar width/style parity + `npm run verify` + `400px` vs `420px` fluid-width doc reconciliation + full `npm run lint` re-measure (prior `37/7`; A.3-1 fixed 6) + Staging findings: `TravelStatsWidget` overflow in Home (`'3.446 km'` wrapping onto 2 lines and a clipped CTA) and slight bottom clipping on the *"Aventuras recientes"* cards (fix in A.4 or defer to Block 4.6 if a redesign is needed).
- **A.5 (P2 — end of Etapa A, before Etapa B / Block 3.2):** comprehensive DX Tools audit & expansion (`src/shared/dev/`, `DevFloatingMenu`, `seedDevData`, `useDevGodMode`, persona switcher, `window.__test_*`); reconcile local access between the founder UID/email config (`VITE_FOUNDER_UID` / `VITE_ADMIN_EMAILS`) and the emulator dev user without weakening Staging/Prod rules; separate the local DX simulator (simulated L0–L4, reset achievements/onboarding, trigger N achievements for scroll QA, empty/Wishlist/power-user profiles) from real Staging/Prod operational controls; verify `ENABLE_DEV_TOOLS` tree-shaking = 0 bytes in the prod bundle; evaluate moving `firebase-tools` to `devDependencies` and updating `caniuse-lite`. *(Neutral: no personal email/UID values hardcoded in repo Markdown.)*
- **A.5b (P2 — manual Git hygiene, ~15–20 min, before Etapa B / Block 3.2):** manually prune historical local/remote branches (`git fetch --all --prune`, classify merged vs unmerged, create `archive/<branch>` tags for unmerged branches with useful history before deleting). **Protected branches (DO NOT delete):** `main`, `feat/on-this-day-memories` (WIP Block 3.2), and any active `release-please` branch.

## 6. Next sequence after merging `fix/edicion-modal-cancel` into `main`
- **Etapa A.3b:** achievement celebration modal (`max-h-[90vh]` + sticky header/close + internal `overflow-y-auto`, seen-once persistence per `uid`).
- **Etapa A.4:** unified `<EmptyState />` + `/map` Wishlist-only state + `/trips` filter-bar parity + `npm run verify` (lint + 13 JSON `es`/`en` parity + anti-copy grep + deep-relative-import scan) + `400px` vs `420px` doc reconciliation + full lint re-measure + Home overflow fixes (`TravelStatsWidget` `'3.446 km'` + *"Aventuras recientes"* bottom clipping; else defer to Block 4.6).
- **Etapa A.5:** DX tools audit & local-simulator split; **A.5b:** manual branch pruning.
- **Release Gate (`release-please`):** do NOT cut a version after A.2 (Prod hotfix on `v1.1.0`) or A.3 alone. Merge the rolling `release-please` PR only after closing **A.3 + A.3b + A.4**, with `main` checked out and `git pull --ff-only origin main` before the final Prod deploy to sync `__APP_VERSION__` and `CHANGELOG.md` (manual step, performed by the Director).

### 6.1 Merge & PR protocol
- The Director reviews the PR and squash-merges into `main`; conventional commits drive `release-please` tagging.
- The agent never commits/pushes/merges; a human performs the merge and tag.

## 7. Guardrails to respect
- Manual Git only (no `commit/push/merge/rebase/reset/checkout`, never touch `main`); atomic 3–5 file batches; Zero-Truncation.

## 8. Related documents
- Siblings: `projectbrief.md`, `productContext.md`, `systemPatterns.md`, `techContext.md`, `progress.md`.
- `docs/FEATURE_STATUS.md`.

## 9. Mitigation plan for `storage.rules`
- Update `storage.rules` to allow shared/co-author read (and later a public token read) **before** enabling Blocks 3.3/3.4, keeping owner-only writes.

## 10. Quick verification commands
- Targeted: `npx eslint <changed-files>` + `npm run build`. Tests: `npx vitest run <file>` (single-file per batch while scoping); full `npm run test:unit` only when a milestone calls for it.
- Editor suites: `npx vitest run src/features/viajes/editor/ui/__tests__/EdicionModal.test.jsx` and `npx vitest run src/features/viajes/editor/ui/__tests__/EditorFocusPanel.test.jsx`.
