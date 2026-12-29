# Keeptrip — Active Context

## 0. Quick Resume Snapshot
- **Last closed merged milestones:** Etapa **A.1** (squash `e416a51`, PR #90) + **fix/ci-java-25** (`4e2406b`, PR #91) — both merged to `main` on **2026-12-29**.
- **Active branch:** `fix/auth-context-session-logouts` — A.2a committed as `356e88c`; A.2b (this refresh) covers `activeContext.md` + `progress.md`. Pending: manual smoke tests, PR, squash-merge to `main`.
- **Key active decision:** monetization stays frozen (`ENABLE_MONETIZATION = false`) — Hobby / 100% Free validation mode until explicit product sign-off. The A.2 auth-settle fix is implemented and validated at the unit level.
- **Exact next step:** manual smoke test across **Local / Staging / Production** (hard reload, popup handshake, tab close/reopen, offline + slow 3G/4G, Kill Switch L3/L4, mobile PWA — watching `browserLocalPersistence` on iOS Safari / installed PWA), then open the PR and squash-merge A.2, then start **Etapa A.3** (`EdicionModal.jsx` Cancel button) → **Etapa A.4**.

## 1. Where we are
- **Etapa A.1 merged** into `main` as `e416a51` (#90): repo hygiene, rules/docs alignment, and the `memory-bank/` set (6 files: `projectbrief.md`, `productContext.md`, `systemPatterns.md`, `techContext.md`, `activeContext.md`, `progress.md`).
- **`fix/ci-java-25` merged** as `4e2406b` (#91): `actions/setup-java@v6` (Temurin JDK 25) + pinned `firebase-tools@16.0.1`.
- **A.2 on `fix/auth-context-session-logouts`:** A.2a committed (`356e88c`); A.2b is this docs-only refresh.
- **Scale (verified):** **426** tracked files, **61** test/spec files (`test` + `spec`, incl. e2e). `npm run test:unit` at A.2a: **52/52 test files, 439 passed / 1 skipped**; `npm run build` green.

### 1.1 What changed this pass (A.2b)
- Docs-only: refreshed `activeContext.md` + `progress.md` to the real post-squash SHAs and the A.2a auth settle fix. No `src/` changes in this pass.

## 2. Recent decisions (real SHAs)
- `e416a51` **A.1 (squash, #90):** repo hygiene + rules/docs alignment + `memory-bank/`. The pre-squash local sub-batch SHAs (`58db46c`, `b8f5f13`, `55f3254`, `73b5b97`, `fdc888f`) collapsed into this single squash commit.
- `4e2406b` **fix/ci-java-25 (#91):** `actions/setup-java@v6` (Temurin JDK 25) + pinned `firebase-tools@16.0.1`.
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
- **`AuthContext.jsx` session logouts:** code fixed on `fix/auth-context-session-logouts` (A.2a `356e88c`); **pending** manual smoke test + PR merge.
- **`userId` (schema) vs `ownerId` (rules create-guard):** `firestore.rules` create guard requires `request.resource.data.ownerId == request.auth.uid`; `viajeSchema.js` still exposes `userId`. `useViajes.js` writes `ownerId = usuario.uid` on creation (create payload, `viajeParaDb`, and the optimistic trip), so writes from that hook satisfy the rules guard. The schema/rules naming mismatch remains tracked for reconciliation **outside** A.2.
- **`storage.rules` owner-only** on `usuarios/{userId}/**` — blocks Blocks 3.3 (co-author media) & 3.4 (public share links).
- **Fluid width drift:** `min(100%, 400px)` in `docs/Sistema_Visual_Base_Keeptrip.md` vs `420px` in `.clinerules` §5.
- **Pre-existing ESLint debt** (37 errors / 7 warnings) — cleanup planned for Etapa A.4.
- **`firebase-tools`** tracked for an optional move to `devDependencies` (not urgent).
- **`browserLocalPersistence` on mobile PWA:** watchpoint during smoke tests (iOS Safari / installed PWA storage retention).

## 5. Queued product/UX items (A.2–A.4)
- **A.2 (in progress):** auth settle fix done on branch; pending smoke test + merge.
- **A.3:** `EdicionModal.jsx` Cancel button.
- **A.4:** unified `<EmptyState />` + `/map` Wishlist empty state + `/trips` filter-bar width/style parity + `npm run verify` + `DevFloatingMenu` quick buttons + pre-existing ESLint cleanup.

## 6. Next sequence after merging `fix/auth-context-session-logouts` into `main`
- **Etapa A.3:** fix the Cancel button in `EdicionModal.jsx`.
- **Etapa A.4:** unified `<EmptyState />` + `/map` Wishlist-only state + `/trips` filter-bar parity + `npm run verify` (lint + 13 JSON `es`/`en` parity + anti-copy grep + deep-relative-import scan) + 3 quick buttons in `DevFloatingMenu` + pre-existing ESLint cleanup (37 errors / 7 warnings).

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
