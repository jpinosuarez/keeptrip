# Keeptrip — Active Context

## 0. Quick Resume Snapshot
- **Last closed sub-batch:** A.1c-1 (`73b5b97`) — created `projectbrief.md`, `productContext.md`, `systemPatterns.md`.
- **Active branch:** `chore/jps-studio-alignment` (local alignment branch off `main`, unpushed).
- **Key active decision:** finish `memory-bank/` (A.1c-2) before opening the PR; monetization stays frozen.
- **Exact next step:** complete `techContext.md` + `activeContext.md` + `progress.md`, then optional footnote polish, then Etapa A.2.

## 1. Where we are
- Completing **Etapa A.1** (repo hygiene & rules/docs alignment) on `chore/jps-studio-alignment`.
- `memory-bank/` is being established as the canonical persistent context (6 files: A.1c-1 + A.1c-2).
- Tracked files move **422 → 425** once A.1c-2 is committed.

### 1.1 What changed this pass (A.1c-2)
- Docs-only: added `techContext.md`, `activeContext.md`, `progress.md`; no `src/` code changes.

## 2. Recent decisions (real SHAs)
- `58db46c` **A.1a:** removed 16 root artifacts; hardened `.gitignore`/`.clineignore`; `ENABLE_WISHLIST` + `ENABLE_MONETIZATION = false` in `FEATURE_FLAGS`.
- `b8f5f13` **A.1b-1:** aligned `.clinerules`, `CLAUDE.md`, `README.md`.
- `55f3254` **A.1b-2:** aligned `docs/AI_AGENT_CONTEXT.md` + `docs/FEATURE_STATUS.md` to `v1.1.0`.
- `73b5b97` **A.1c-1:** created `projectbrief.md`, `productContext.md`, `systemPatterns.md`.
- **A.1c-2 (current):** completing `memory-bank/` with `techContext.md`, `activeContext.md`, `progress.md`.

## 3. Paused & frozen
- **Block 3.2** (*On This Day* / Memory Capsule): paused; WIP saved on `feat/on-this-day-memories`.
- **Monetization (Blocks 4.1–4.2):** frozen (`ENABLE_MONETIZATION = false`). No paywalls/ads.

## 4. Open risks & technical debt
- **`userId` (schema) vs `ownerId` (rules create-guard)** discrepancy — verify callers before changing trip creation or rules.
- **`storage.rules` owner-only** on `usuarios/{userId}/**` — blocks Blocks 3.3 (co-author media) & 3.4 (public share links).
- **Fluid width drift:** `min(100%, 400px)` in `docs/Sistema_Visual_Base_Keeptrip.md` vs `420px` in `.clinerules` §5.
- **Pre-existing ESLint debt** (37 errors / 7 warnings).
- **Stale "coming in A.1c"** footnotes in `.clinerules`, `CLAUDE.md`, `README.md`, `docs/AI_AGENT_CONTEXT.md` (optional single polish commit before PR).

## 5. Queued product/UX items (A.2–A.4)
- `AuthContext.jsx` session logouts; `EdicionModal.jsx` Cancel button; unified `<EmptyState />` + `/map` Wishlist empty state; `/trips` filter-bar width/style parity.

## 6. Next sequence after merging `chore/jps-studio-alignment` into `main`
- **Etapa A.2:** root fix for session logouts in `AuthContext.jsx`.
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
- Targeted: `npx eslint <changed-files>` + `npm run build`. Tests: `npx vitest run <file>` (single-file only; never full suites while scoping).
