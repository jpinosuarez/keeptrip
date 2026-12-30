import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  getTravelerLevel,
  TRAVELER_LEVELS,
  resolveConquestColor,
  isConquestColorUnlocked as checkConquestColorUnlocked,
} from './travelerLevel';
import {
  buildStats,
  evaluateAchievements,
  getAchievementsWithProgress,
  calculateXPBreakdown,
  calculateCountryEmblems,
  getNextAchievableBadges,
} from './achievementsEngine';
import { ENABLE_GAMIFICATION } from '@shared/config';
import { useDevGodMode } from './useDevGodMode';
import { useAuth } from '@app/providers/AuthContext';

// -----------------------------------------------------------------------------
// Seen-once persistence (Etapa A.3b).
//
// Per-account state under `keeptrip_seen_achievements_<uid>`:
//   { seenIds: string[], celebratedLevel: string|null, updatedAt: number }
//   - `seenIds`        : achievement ids the user has DISMISSED/acknowledged.
//   - `celebratedLevel`: traveler level id whose level-up was dismissed.
//
// An item becomes "seen" ONLY on dismiss/acknowledge (never at queue time), so
// reloading mid-modal re-queues the un-dismissed items without spamming the
// dismissed ones. localStorage is authoritative for the device (instant and
// offline-safe); a best-effort non-destructive Firestore sync
// (`usuarios/{uid}.celebratedAchievements`, permitted by the existing owner
// write rule) adds cross-device suppression without blocking the UI.
// `resetSeenState(uid)` is the reset seam for the Etapa A.5 DX "Reset
// Achievements" action. The legacy unscoped key is never migrated into an
// account (cross-account safety on shared browsers).
// -----------------------------------------------------------------------------

export const HYDRATION_SETTLE_MS = 800;
export const LEGACY_STORAGE_KEY = 'keeptrip-achievements';

const DISMISS_DEBOUNCE_MS = 250;
const EMPTY_CELEBRATIONS = Object.freeze([]);
const EMPTY_STATS = Object.freeze({});
const LEVEL_RANK = new Map(TRAVELER_LEVELS.map((level, index) => [level.id, index]));
const LOWEST_LEVEL_ID = TRAVELER_LEVELS[0]?.id || 'dreamer';

const levelRank = (levelId) => (levelId && LEVEL_RANK.has(levelId) ? LEVEL_RANK.get(levelId) : -1);

export const getSeenStorageKey = (uid) => `keeptrip_seen_achievements_${uid}`;

export const writeSeenState = (uid, state) => {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getSeenStorageKey(uid), JSON.stringify(state));
  } catch {
    // localStorage unavailable (private mode / blocked cookies): ignore.
  }
};

export const clearSeenState = (uid) => {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getSeenStorageKey(uid));
  } catch {
    // ignore
  }
};

export const readSeenState = (uid) => {
  if (!uid || typeof window === 'undefined') return null;
  try {
    // Drop the pre-A.3b unscoped key WITHOUT copying it into the current uid
    // (prevents cross-account bleed on shared browsers).
    if (window.localStorage.getItem(LEGACY_STORAGE_KEY) !== null) {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
    const raw = window.localStorage.getItem(getSeenStorageKey(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

/** Fire-and-forget Firestore sync; never throws, never blocks the UI. */
export const syncSeenToFirestore = (uid, state) => {
  if (!uid || typeof window === 'undefined') return Promise.resolve(false);
  return Promise.resolve()
    .then(async () => {
      const { doc, setDoc } = await import('firebase/firestore');
      const { db } = await import('@shared/firebase');
      await setDoc(
        doc(db, 'usuarios', uid),
        { celebratedAchievements: { ...state } },
        { merge: true },
      );
      return true;
    })
    .catch(() => false);
};

/**
 * Best-effort Firestore read. `ok` distinguishes a confirmed read (present or
 * absent) from a failed one (offline / permission-denied / transient error), so
 * the reconciliation never overwrites Firestore while offline.
 */
export const loadSeenFromFirestore = async (uid) => {
  if (!uid || typeof window === 'undefined') return { ok: false, data: null };
  try {
    const { doc, getDoc } = await import('firebase/firestore');
    const { db } = await import('@shared/firebase');
    const snap = await getDoc(doc(db, 'usuarios', uid));
    if (!snap.exists()) return { ok: true, data: null };
    const data = snap.data()?.celebratedAchievements;
    return { ok: true, data: data && typeof data === 'object' ? data : null };
  } catch {
    return { ok: false, data: null };
  }
};

/**
 * Reset seam for Etapa A.5 DX tools. Writes an empty seen state pinned to the
 * lowest traveler level so the archive replays cleanly (dismissing the replayed
 * items marks them seen again), both locally and in Firestore.
 */
export const resetSeenState = (uid) => {
  if (!uid || typeof window === 'undefined') return Promise.resolve(false);
  const replay = { seenIds: [], celebratedLevel: LOWEST_LEVEL_ID, updatedAt: Date.now() };
  writeSeenState(uid, replay);
  return syncSeenToFirestore(uid, replay);
};

const isE2ERuntime = () =>
  typeof window !== 'undefined' &&
  (window.navigator?.webdriver === true || import.meta.env.VITE_E2E === 'true');

const celebrationKey = (item) =>
  item?.type === 'level-up' ? `level-up:${item?.data?.id}` : `achievement:${item?.data?.id}`;

/**
 * Manages the gamification lifecycle: evaluates achievements + level-ups,
 * detects NEW unlocks, and queues celebrations once per account (uid).
 *
 * Hydration contract:
 *  - Nothing is seeded, diffed, or queued while `cargando || loadingProfile ||
 *    viajesLoading`, so historical unlocks can never pop as "new".
 *  - On the first fully hydrated pass a bounded settle window lets multi-wave
 *    Firestore snapshots coalesce before the single reconciliation.
 *  - First evaluation for a uid seeds silently locally (historical suppressed);
 *    later evaluations queue only the delta versus `seenIds`.
 */
export const useAchievements = ({
  paisesVisitados = [],
  bitacora = [],
  todasLasParadas = [],
  viajesLoading = false,
  hydrationSettleMs = HYDRATION_SETTLE_MS,
}) => {
  const [celebrationBucket, setCelebrationBucket] = useState({ uid: null, items: [] });
  const [settledScope, setSettledScope] = useState({ scope: null });
  const auth = useAuth() || {};
  const { usuario, userProfile, cargando, loadingProfile } = auth;
  const uid = usuario?.uid || null;

  // DEV-only Gamification God Mode (session-scoped). `useDevGodMode` lazily
  // imports the override store + simulation behind `import.meta.env.DEV`, so
  // production bundles contain neither the payloads nor the session key.
  const { enabled: devGodModeEnabled, sim: devGodModeSim } = useDevGodMode();
  const godModeActive = ENABLE_GAMIFICATION && devGodModeEnabled;

  const pendingQueueRef = useRef(new Map());
  const lastUidRef = useRef(uid);
  const lastDismissAtRef = useRef(0);

  const countryCount = paisesVisitados.length;
  const hydrated = Boolean(uid) && !cargando && !loadingProfile && !viajesLoading;
  const hydrationScope = useMemo(
    () => (ENABLE_GAMIFICATION && hydrated ? { uid } : null),
    [hydrated, uid],
  );
  const hydrationSettled = hydrationScope !== null && settledScope.scope === hydrationScope;

  // Derived celebrations: switching/logging out of a uid instantly exposes [].
  const celebrations =
    celebrationBucket.uid === uid ? celebrationBucket.items : EMPTY_CELEBRATIONS;

  // Reset in-flight bookkeeping when the account changes (no setState here).
  useEffect(() => {
    if (lastUidRef.current !== uid) {
      lastUidRef.current = uid;
      pendingQueueRef.current = new Map();
      lastDismissAtRef.current = 0;
    }
  }, [uid]);

  // Bounded settle window: coalesces multi-wave snapshots before the single
  // reconciliation. setState lives ONLY inside the timeout callback.
  useEffect(() => {
    if (!hydrationScope) return undefined;
    let cancelled = false;
    const timer = setTimeout(() => {
      if (cancelled) return;
      setSettledScope({ scope: hydrationScope });
    }, hydrationSettleMs);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [hydrationScope, hydrationSettleMs]);

  // Reconciliation: runs once hydration has settled and again on genuine data
  // changes. All queueing happens inside promise callbacks, never synchronously
  // in the effect body (no set-state-in-effect).
  useEffect(() => {
    if (!ENABLE_GAMIFICATION || !uid || !hydrationSettled) return undefined;

    const stats = buildStats(paisesVisitados, bitacora, todasLasParadas, userProfile);
    const unlocked = evaluateAchievements(stats);
    const currentLevel = getTravelerLevel(countryCount);

    const queueDeltas = (seen) => {
      const activeBucket = celebrationBucket.uid === uid ? celebrationBucket.items : [];
      const existingKeys = new Set(activeBucket.map(celebrationKey));
      const prevSeenIds = new Set(Array.isArray(seen?.seenIds) ? seen.seenIds : []);
      const prevRank = levelRank(seen?.celebratedLevel);

      const queue = [];
      // Level-up: only on a real rank upgrade (never a downgrade) and never
      // while the same level-up is already queued.
      const levelKey = `level-up:${currentLevel.id}`;
      const currentRank = levelRank(currentLevel.id);
      const isLevelUp =
        currentRank >= 0 &&
        currentRank > prevRank &&
        !pendingQueueRef.current.has(levelKey) &&
        !existingKeys.has(levelKey);
      if (isLevelUp) queue.push({ type: 'level-up', data: currentLevel });

      for (const achievement of unlocked) {
        const key = `achievement:${achievement.id}`;
        if (prevSeenIds.has(achievement.id)) continue;
        if (pendingQueueRef.current.has(key)) continue;
        if (existingKeys.has(key)) continue;
        queue.push({ type: 'achievement', data: achievement });
      }
      if (queue.length === 0) return;

      for (const item of queue) pendingQueueRef.current.set(celebrationKey(item), item);

      // Automated E2E runs must never mount full-screen celebration overlays
      // (they sit at Z_INDEX.celebration and intercept editor pointer events).
      const allowCelebrations =
        !isE2ERuntime() ||
        (typeof window !== 'undefined' &&
          window.__ENABLE_GAMIFICATION_CELEBRATIONS_E2E__ === true);

      if (allowCelebrations) {
        setCelebrationBucket((prev) => {
          const baseItems = prev.uid === uid ? prev.items : [];
          const baseKeys = new Set(baseItems.map(celebrationKey));
          const fresh = queue.filter((item) => !baseKeys.has(celebrationKey(item)));
          if (fresh.length === 0) return prev.uid === uid ? prev : { uid, items: [] };
          return { uid, items: [...baseItems, ...fresh] };
        });
      }
    };

    let cancelled = false;
    const reconcile = async () => {
      const localSeen = readSeenState(uid);
      if (cancelled) return;
      if (localSeen) {
        queueDeltas(localSeen);
        return;
      }
      const remote = await loadSeenFromFirestore(uid);
      if (cancelled) return;
      if (remote.ok && remote.data) {
        writeSeenState(uid, remote.data);
        queueDeltas(remote.data);
        return;
      }
      const seed = {
        seenIds: unlocked.map((achievement) => achievement.id),
        celebratedLevel: currentLevel.id,
        updatedAt: Date.now(),
      };
      writeSeenState(uid, seed);
      // Mirror the silent seed only when the Firestore read was confirmed
      // (present-or-absent). Offline/denied stays local-only (A.2a pattern).
      if (remote.ok) syncSeenToFirestore(uid, seed);
    };

    void Promise.resolve()
      .then(reconcile)
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [
    uid,
    hydrationSettled,
    countryCount,
    paisesVisitados,
    bitacora,
    todasLasParadas,
    userProfile,
    celebrationBucket,
  ]);

  // Single batched write per dismissal: one localStorage read, one write and
  // one Firestore sync (no N billed writes on a bulk dismiss).
  const markSeenBatch = useCallback(
    (items) => {
      if (!uid || !Array.isArray(items) || items.length === 0) return;
      const current = readSeenState(uid) || { seenIds: [], celebratedLevel: null };
      const seenIds = new Set(Array.isArray(current.seenIds) ? current.seenIds : []);
      let celebratedLevel = current.celebratedLevel ?? null;
      let celebratedRank = levelRank(celebratedLevel);

      for (const item of items) {
        pendingQueueRef.current.delete(celebrationKey(item));
        if (item?.type === 'level-up') {
          const levelId = item?.data?.id;
          const rank = levelRank(levelId);
          if (levelId && rank > celebratedRank) {
            celebratedLevel = levelId;
            celebratedRank = rank;
          }
        } else if (item?.data?.id) {
          seenIds.add(item.data.id);
        }
      }

      const next = { seenIds: [...seenIds], celebratedLevel, updatedAt: Date.now() };
      writeSeenState(uid, next);
      syncSeenToFirestore(uid, next);
    },
    [uid],
  );

  const dismissCelebration = useCallback(() => {
    if (!uid) return;
    const now = Date.now();
    // Coalesce rapid double-clicks so one tap can never skip an item.
    if (now - lastDismissAtRef.current < DISMISS_DEBOUNCE_MS) return;
    const items = celebrationBucket.uid === uid ? celebrationBucket.items : [];
    const [first, ...rest] = items;
    if (!first) return;
    lastDismissAtRef.current = now;
    markSeenBatch([first]);
    setCelebrationBucket({ uid, items: rest });
  }, [uid, celebrationBucket, markSeenBatch]);

  const dismissAll = useCallback(() => {
    if (!uid) return;
    const items = celebrationBucket.uid === uid ? celebrationBucket.items : [];
    if (items.length === 0) return;
    markSeenBatch(items);
    setCelebrationBucket({ uid, items: [] });
  }, [uid, celebrationBucket, markSeenBatch]);

  // Always-available data (not dependent on celebrations)
  const stats = useMemo(
    () =>
      ENABLE_GAMIFICATION
        ? buildStats(paisesVisitados, bitacora, todasLasParadas, userProfile)
        : EMPTY_STATS,
    [paisesVisitados, bitacora, todasLasParadas, userProfile],
  );

  const achievementsWithProgress = useMemo(() => {
    if (!ENABLE_GAMIFICATION) return [];
    if (godModeActive && devGodModeSim) return devGodModeSim.getSimulatedGodModeBadges();
    return getAchievementsWithProgress(stats);
  }, [godModeActive, devGodModeSim, stats]);

  // Group trips + their stops on the fly so the XP 2.0 / emblem engines stay
  // 100% in-memory (no extra Firestore reads, no N+1 queries).
  const viajes = useMemo(() => {
    if (!ENABLE_GAMIFICATION) return [];
    const stopsByTrip = new Map();
    for (const parada of Array.isArray(todasLasParadas) ? todasLasParadas : []) {
      const tripId = parada?.viajeId;
      if (!tripId) continue;
      if (!stopsByTrip.has(tripId)) stopsByTrip.set(tripId, []);
      stopsByTrip.get(tripId).push(parada);
    }
    const trips = Array.isArray(bitacora) ? bitacora : [];
    return trips.map((trip) => ({ ...trip, paradas: stopsByTrip.get(trip.id) || [] }));
  }, [bitacora, todasLasParadas]);

  const xpBreakdown = useMemo(() => {
    if (!ENABLE_GAMIFICATION) return null;
    if (godModeActive && devGodModeSim) return devGodModeSim.getGodModeXpBreakdown();
    return calculateXPBreakdown(viajes, userProfile);
  }, [godModeActive, devGodModeSim, viajes, userProfile]);

  const countryEmblems = useMemo(() => {
    if (!ENABLE_GAMIFICATION) return [];
    if (godModeActive && devGodModeSim) return devGodModeSim.getSimulatedGodModeEmblems();
    return calculateCountryEmblems(viajes, userProfile);
  }, [godModeActive, devGodModeSim, viajes, userProfile]);

  const nextAchievableBadges = useMemo(
    () => (ENABLE_GAMIFICATION ? getNextAchievableBadges(achievementsWithProgress, 2) : []),
    [achievementsWithProgress],
  );

  const totalXP = xpBreakdown?.totalXP || 0;

  const conquestColor = useMemo(
    () => resolveConquestColor(userProfile, totalXP),
    [userProfile, totalXP],
  );

  const conquestColorUnlocked = useMemo(
    () => (godModeActive ? true : checkConquestColorUnlocked(totalXP)),
    [godModeActive, totalXP],
  );

  return {
    celebrations,
    dismissCelebration,
    dismissAll,
    stats,
    achievementsWithProgress,
    xpBreakdown,
    countryEmblems,
    nextAchievableBadges,
    conquestColor,
    isConquestColorUnlocked: conquestColorUnlocked,
  };
};
