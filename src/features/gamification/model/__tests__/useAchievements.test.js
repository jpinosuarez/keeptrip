/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach, beforeAll } from 'vitest';
import React from 'react';
import { renderHook, act, cleanup } from '@testing-library/react';

const authState = vi.hoisted(() => ({
  uid: null,
  userProfile: null,
  cargando: true,
  loadingProfile: true,
}));

vi.mock('@app/providers/AuthContext', () => ({
  useAuth: () => ({
    usuario: authState.uid ? { uid: authState.uid } : null,
    userProfile: authState.userProfile,
    cargando: authState.cargando,
    loadingProfile: authState.loadingProfile,
  }),
}));

vi.mock('@shared/config', () => ({ ENABLE_GAMIFICATION: true }));

vi.mock('../useDevGodMode', () => ({
  useDevGodMode: () => ({ enabled: false, sim: null }),
}));

const firestoreMocks = vi.hoisted(() => ({
  doc: vi.fn((_db, collectionPath, id) => ({ path: `${collectionPath}/${id}` })),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteField: vi.fn(() => ({ __deleteField: true })),
  db: { name: 'mock-db' },
}));

vi.mock('firebase/firestore', () => ({
  doc: (...args) => firestoreMocks.doc(...args),
  getDoc: (...args) => firestoreMocks.getDoc(...args),
  setDoc: (...args) => firestoreMocks.setDoc(...args),
  updateDoc: (...args) => firestoreMocks.updateDoc(...args),
  deleteField: () => firestoreMocks.deleteField(),
}));

vi.mock('@shared/firebase', () => ({ db: firestoreMocks.db }));

import {
  useAchievements,
  getSeenStorageKey,
  readSeenState,
  writeSeenState,
  clearSeenState,
  resetSeenState,
  LEGACY_STORAGE_KEY,
} from '../useAchievements';

const UID_A = 'user-a';
const UID_B = 'user-b';

const makeTrip = (id, extra = {}) => ({ id, status: 'completed', paisCodigo: 'AR', ...extra });

const BASE_TRIPS = [makeTrip('t1')];

const DELTA_TRIPS = [
  makeTrip('t1', { fechaInicio: '2026-01-10', fechaFin: '2026-01-12', gallery: ['photo-1.jpg'] }),
  makeTrip('t2'),
  makeTrip('t3'),
];

const LEVELUP_COUNTRIES = ['AR', 'CL', 'BR', 'UY'];

// Real unlock sets (verified against achievementDefinitions + achievementsEngine):
//  - 1 trip + 1 country    -> first_stamp, first_step, solo_adventure (level "local")
//  - 3 trips (dated+photo) -> adds three_trips, first_photo, first_dates
//  - 1 trip + 4 countries  -> adds globe_trotter and a "local" -> "explorer" level-up
const BASE_SEEN = {
  seenIds: ['first_stamp', 'first_step', 'solo_adventure'],
  celebratedLevel: 'local',
  updatedAt: 1,
};

const ALL_SEEN_IDS = [
  'first_stamp',
  'first_step',
  'three_trips',
  'first_photo',
  'first_dates',
  'solo_adventure',
];

const celebrationKeys = (celebrations) =>
  celebrations.map((celebration) =>
    celebration.type === 'level-up'
      ? `level-up:${celebration.data.id}`
      : `achievement:${celebration.data.id}`,
  );

const PROPS = (overrides = {}) => ({
  paisesVisitados: ['AR'],
  bitacora: BASE_TRIPS,
  todasLasParadas: [],
  viajesLoading: false,
  hydrationSettleMs: 5,
  ...overrides,
});

const renderHarness = (initialProps = PROPS(), wrapper) => {
  const options = { initialProps };
  if (wrapper) options.wrapper = wrapper;
  return renderHook(
    (props) =>
      useAchievements({
        paisesVisitados: [],
        bitacora: [],
        todasLasParadas: [],
        viajesLoading: false,
        hydrationSettleMs: 5,
        ...props,
      }),
    options,
  );
};

const flushSettle = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
};

const hydrate = async (harness, props = PROPS()) => {
  authState.cargando = false;
  authState.loadingProfile = false;
  harness.rerender(props);
  await flushSettle();
};

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  authState.uid = UID_A;
  authState.userProfile = null;
  authState.cargando = true;
  authState.loadingProfile = true;
  firestoreMocks.getDoc.mockReset();
  firestoreMocks.getDoc.mockResolvedValue({ exists: () => false, data: () => undefined });
  firestoreMocks.setDoc.mockReset();
  firestoreMocks.setDoc.mockResolvedValue(undefined);
});

beforeAll(async () => {
  // Warm the dynamically imported (mocked) modules so the first reconciliation
  // never races the settle window on a cold module graph.
  await import('firebase/firestore');
  await import('@shared/firebase');
});

afterEach(() => {
  cleanup();
});

describe('useAchievements — uid-scoped seen-once persistence (A.3b)', () => {
  it('gates on hydration and silently seeds a brand-new uid', async () => {
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS, viajesLoading: true }));
    await flushSettle();
    expect(harness.result.current.celebrations).toEqual([]);
    expect(window.localStorage.getItem(getSeenStorageKey(UID_A))).toBeNull();
    expect(firestoreMocks.setDoc).not.toHaveBeenCalled();

    authState.cargando = false;
    harness.rerender(PROPS({ bitacora: DELTA_TRIPS }));
    await flushSettle();
    expect(harness.result.current.celebrations).toEqual([]);
    expect(firestoreMocks.setDoc).not.toHaveBeenCalled();

    authState.loadingProfile = false;
    harness.rerender(PROPS({ bitacora: DELTA_TRIPS }));
    await flushSettle();

    expect(harness.result.current.celebrations).toEqual([]);
    const seeded = readSeenState(UID_A);
    expect(seeded.seenIds.length).toBeGreaterThan(0);
    expect(seeded.celebratedLevel).toBe('local');
    expect(firestoreMocks.setDoc).toHaveBeenCalledTimes(1);
    const [, payload, options] = firestoreMocks.setDoc.mock.calls[0];
    expect(payload.celebratedAchievements.seenIds).toEqual(
      expect.arrayContaining(['three_trips', 'first_photo', 'first_dates']),
    );
    expect(options).toEqual({ merge: true });
  });

  it('suppresses already-seen achievements on reload with a persisted seen set', async () => {
    writeSeenState(UID_A, { seenIds: ALL_SEEN_IDS, celebratedLevel: 'local', updatedAt: 2 });
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));

    expect(harness.result.current.celebrations).toEqual([]);
    expect(firestoreMocks.getDoc).not.toHaveBeenCalled();
  });

  it('queues only the brand-new delta after previous dismissals', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));

    expect(celebrationKeys(harness.result.current.celebrations)).toEqual([
      'achievement:three_trips',
      'achievement:first_photo',
      'achievement:first_dates',
    ]);
  });

  it('isolates celebrations per uid without leaking seen state', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));
    expect(harness.result.current.celebrations.length).toBe(3);

    authState.uid = UID_B;
    harness.rerender(PROPS({ bitacora: DELTA_TRIPS }));
    expect(harness.result.current.celebrations).toEqual([]);
    await flushSettle();

    expect(harness.result.current.celebrations).toEqual([]);
    const seenB = readSeenState(UID_B);
    expect(seenB).toBeTruthy();
    expect(seenB.seenIds).toEqual(
      expect.arrayContaining(['three_trips', 'first_photo', 'first_dates']),
    );
    const seenA = readSeenState(UID_A);
    expect(seenA.seenIds).toEqual(BASE_SEEN.seenIds);
    expect(seenA.seenIds).not.toContain('three_trips');
  });

  it('persists every dismissed item with a single batched write on dismissAll', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));
    expect(harness.result.current.celebrations.length).toBe(3);

    firestoreMocks.setDoc.mockClear();
    await act(async () => {
      harness.result.current.dismissAll();
    });

    expect(harness.result.current.celebrations).toEqual([]);
    const persisted = readSeenState(UID_A);
    expect(persisted.seenIds).toEqual(
      expect.arrayContaining([
        'first_stamp',
        'first_step',
        'solo_adventure',
        'three_trips',
        'first_photo',
        'first_dates',
      ]),
    );
    expect(firestoreMocks.setDoc).toHaveBeenCalledTimes(1);
    const [, payload, options] = firestoreMocks.setDoc.mock.calls[0];
    expect(payload.celebratedAchievements.seenIds).toEqual(
      expect.arrayContaining(['three_trips', 'first_photo', 'first_dates']),
    );
    expect(options).toEqual({ merge: true });

    harness.rerender(PROPS({ bitacora: DELTA_TRIPS }));
    await flushSettle();
    expect(harness.result.current.celebrations).toEqual([]);
  });

  it('marks only the first item as seen and guards rapid double clicks', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));
    expect(harness.result.current.celebrations.length).toBe(3);

    firestoreMocks.setDoc.mockClear();
    await act(async () => {
      harness.result.current.dismissCelebration();
      harness.result.current.dismissCelebration();
    });

    expect(celebrationKeys(harness.result.current.celebrations)).toEqual([
      'achievement:first_photo',
      'achievement:first_dates',
    ]);
    const persisted = readSeenState(UID_A);
    expect(persisted.seenIds).toContain('three_trips');
    expect(persisted.seenIds).not.toContain('first_photo');
    expect(persisted.seenIds).not.toContain('first_dates');
    expect(firestoreMocks.setDoc).toHaveBeenCalledTimes(1);
  });

  it('re-queues un-dismissed items after a mid-modal reload and suppresses dismissed ones', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));
    expect(harness.result.current.celebrations.length).toBe(3);

    await act(async () => {
      harness.result.current.dismissCelebration();
    });
    expect(celebrationKeys(harness.result.current.celebrations)).toEqual([
      'achievement:first_photo',
      'achievement:first_dates',
    ]);

    harness.unmount();
    const remount = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(remount, PROPS({ bitacora: DELTA_TRIPS }));
    expect(celebrationKeys(remount.result.current.celebrations)).toEqual([
      'achievement:first_photo',
      'achievement:first_dates',
    ]);
  });

  it('queues a level-up exactly once even across re-renders before dismissal', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    const harness = renderHarness(PROPS({ paisesVisitados: LEVELUP_COUNTRIES }));
    await hydrate(harness, PROPS({ paisesVisitados: LEVELUP_COUNTRIES }));

    expect(celebrationKeys(harness.result.current.celebrations)).toEqual([
      'level-up:explorer',
      'achievement:globe_trotter',
    ]);

    harness.rerender(PROPS({ paisesVisitados: LEVELUP_COUNTRIES }));
    await flushSettle();
    expect(celebrationKeys(harness.result.current.celebrations)).toEqual([
      'level-up:explorer',
      'achievement:globe_trotter',
    ]);
  });

  it('never queues a level-up on a downgrade', async () => {
    writeSeenState(UID_A, {
      seenIds: BASE_SEEN.seenIds,
      celebratedLevel: 'explorer',
      updatedAt: 3,
    });
    const harness = renderHarness(PROPS({ paisesVisitados: ['AR'] }));
    await hydrate(harness, PROPS({ paisesVisitados: ['AR'] }));

    expect(harness.result.current.celebrations).toEqual([]);
  });

  it('keeps celebrations unique under React StrictMode double mount', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }), ({ children }) =>
      React.createElement(React.StrictMode, null, children),
    );
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));

    const keys = celebrationKeys(harness.result.current.celebrations);
    expect(keys.length).toBe(3);
    expect(new Set(keys).size).toBe(3);
  });

  it('seeds locally only when the Firestore read fails (offline/denied)', async () => {
    firestoreMocks.getDoc.mockRejectedValue(new Error('permission-denied'));
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));

    expect(harness.result.current.celebrations).toEqual([]);
    expect(readSeenState(UID_A)).toBeTruthy();
    expect(readSeenState(UID_A).seenIds.length).toBeGreaterThan(0);
    expect(firestoreMocks.setDoc).not.toHaveBeenCalled();
  });

  it('degrades gracefully when the dismissal sync fails offline', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));
    expect(harness.result.current.celebrations.length).toBe(3);

    firestoreMocks.setDoc.mockRejectedValue(new Error('offline'));
    await act(async () => {
      harness.result.current.dismissAll();
    });
    await flushSettle();

    expect(harness.result.current.celebrations).toEqual([]);
    expect(readSeenState(UID_A).seenIds).toEqual(expect.arrayContaining(['three_trips']));

    harness.rerender(PROPS({ bitacora: DELTA_TRIPS }));
    await flushSettle();
    expect(harness.result.current.celebrations).toEqual([]);
  });

  it('adopts the Firestore seen snapshot on a fresh device instead of re-celebrating', async () => {
    firestoreMocks.getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({
        celebratedAchievements: {
          seenIds: ALL_SEEN_IDS,
          celebratedLevel: 'local',
          updatedAt: 5,
        },
      }),
    });
    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));

    expect(harness.result.current.celebrations).toEqual([]);
    const adopted = readSeenState(UID_A);
    expect(adopted.seenIds).toEqual(
      expect.arrayContaining(['three_trips', 'first_photo', 'first_dates']),
    );
    expect(adopted.celebratedLevel).toBe('local');
  });

  it('removes the legacy unscoped key without migrating it into the account', async () => {
    window.localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify({ unlockedIds: ['legend'], celebratedLevel: 'mythic' }),
    );
    const harness = renderHarness(PROPS({ bitacora: BASE_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: BASE_TRIPS }));

    expect(window.localStorage.getItem(LEGACY_STORAGE_KEY)).toBeNull();
    const seeded = readSeenState(UID_A);
    expect(seeded).toBeTruthy();
    expect(seeded.seenIds).not.toContain('legend');
    expect(seeded.celebratedLevel).toBe('local');
    expect(getSeenStorageKey(UID_A)).toBe(`keeptrip_seen_achievements_${UID_A}`);
  });

  it('resetSeenState writes an empty seen state and replays celebrations on the next mount', async () => {
    writeSeenState(UID_A, { seenIds: ALL_SEEN_IDS, celebratedLevel: 'local', updatedAt: 9 });
    firestoreMocks.setDoc.mockClear();

    await act(async () => {
      await resetSeenState(UID_A);
    });

    const reset = readSeenState(UID_A);
    expect(reset.seenIds).toEqual([]);
    expect(reset.celebratedLevel).toBe('dreamer');
    expect(typeof reset.updatedAt).toBe('number');
    expect(firestoreMocks.setDoc).toHaveBeenCalledTimes(1);
    const [, payload, options] = firestoreMocks.setDoc.mock.calls[0];
    expect(payload.celebratedAchievements.seenIds).toEqual([]);
    expect(payload.celebratedAchievements.celebratedLevel).toBe('dreamer');
    expect(options).toEqual({ merge: true });
    expect(firestoreMocks.deleteField).not.toHaveBeenCalled();

    const harness = renderHarness(PROPS());
    await hydrate(harness, PROPS());
    expect(celebrationKeys(harness.result.current.celebrations)).toEqual([
      'level-up:local',
      'achievement:first_stamp',
      'achievement:first_step',
      'achievement:solo_adventure',
    ]);
  });

  it('clearSeenState wipes the local store back to silent-seed mode', async () => {
    writeSeenState(UID_A, BASE_SEEN);
    expect(readSeenState(UID_A)).toBeTruthy();

    clearSeenState(UID_A);
    expect(readSeenState(UID_A)).toBeNull();

    const harness = renderHarness(PROPS({ bitacora: DELTA_TRIPS }));
    await hydrate(harness, PROPS({ bitacora: DELTA_TRIPS }));
    expect(harness.result.current.celebrations).toEqual([]);
    expect(readSeenState(UID_A).seenIds.length).toBeGreaterThan(0);
  });
});
