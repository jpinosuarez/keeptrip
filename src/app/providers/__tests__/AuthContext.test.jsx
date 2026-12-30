/* @vitest-environment jsdom */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, waitFor, fireEvent, cleanup } from '@testing-library/react';

// ── Shared mutable auth state (hoisted so both mocks share the same refs) ──
const mockAuthState = vi.hoisted(() => ({
  listeners: new Set(),
  currentUser: null,
}));

const mockFirestoreState = vi.hoisted(() => ({
  getDocImpl: null,
  setDocImpl: null,
}));

vi.mock('firebase/auth', () => {
  const emit = (user) => {
    mockAuthState.currentUser = user;
    mockAuthState.listeners.forEach((cb) => cb(user));
  };

  return {
    onAuthStateChanged: vi.fn((_auth, cb) => {
      mockAuthState.listeners.add(cb);
      return () => mockAuthState.listeners.delete(cb);
    }),
    signInWithPopup: vi.fn(async () => {}),
    signInWithEmailAndPassword: vi.fn(async () => {
      emit({ uid: 'emulator-uid', email: 'test@emulator.test', displayName: 'Test' });
    }),
    signOut: vi.fn(async () => {
      emit(null);
    }),
    updateProfile: vi.fn(async () => {}),
    __emitAuthState: emit,
  };
});

vi.mock('@shared/firebase', () => ({
  auth: {
    get currentUser() {
      return mockAuthState.currentUser;
    },
    authStateReady: vi.fn(async () => mockAuthState.currentUser),
  },
  db: { _mock: true },
  googleProvider: { _mock: true },
  isEmulator: false,
}));

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(() => ({ _mockRef: true })),
  getDoc: vi.fn(async (ref) => {
    if (mockFirestoreState.getDocImpl) {
      return mockFirestoreState.getDocImpl(ref);
    }
    return { exists: () => false, data: () => null };
  }),
  setDoc: vi.fn(async (ref, data, opts) => {
    if (mockFirestoreState.setDocImpl) {
      return mockFirestoreState.setDocImpl(ref, data, opts);
    }
    return undefined;
  }),
}));

import { AuthProvider, useAuth } from '../AuthContext';
import { auth } from '@shared/firebase';
import * as authApi from 'firebase/auth';
import { getDoc, setDoc } from 'firebase/firestore';

const testUser = {
  uid: 'uid-123',
  email: 'explorer@keeptrip.test',
  displayName: 'Valeria',
  photoURL: 'https://example.com/avatar.png',
};

function Probe() {
  const authContext = useAuth();
  const [wishlist, setWishlist] = React.useState('none');

  const runWishlistChecks = async () => {
    const addInvalid = await authContext.agregarAWishlist(null);
    const removeMissing = await authContext.eliminarDeWishlist('missing-id');
    const containsMissing = authContext.estaEnWishlist('ZZ');
    setWishlist(JSON.stringify({ addInvalid, removeMissing, containsMissing }));
  };

  return (
    <div>
      <span data-testid="usuario">{authContext.usuario ? authContext.usuario.email : 'null'}</span>
      <span data-testid="cargando">{String(authContext.cargando)}</span>
      <span data-testid="profile-loading">{String(authContext.loadingProfile)}</span>
      <span data-testid="profile-name">{authContext.userProfile?.displayName || 'none'}</span>
      <span data-testid="wishlist-results">{wishlist}</span>
      <button type="button" onClick={() => authContext.logout()}>logout</button>
      <button type="button" onClick={runWishlistChecks}>wishlist</button>
    </div>
  );
}

const renderProvider = () =>
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>
  );

beforeEach(() => {
  mockAuthState.listeners.clear();
  mockAuthState.currentUser = null;
  mockFirestoreState.getDocImpl = null;
  mockFirestoreState.setDocImpl = null;
  window.localStorage.clear();
  vi.clearAllMocks();
  auth.authStateReady.mockImplementation(async () => mockAuthState.currentUser);
});

afterEach(() => {
  cleanup();
  mockAuthState.listeners.clear();
  mockAuthState.currentUser = null;
  window.localStorage.clear();
});

describe('AuthContext — session settle & transient-null resilience', () => {
  it('exposes loading=true while unresolved, then commits a user and the session hint', async () => {
    renderProvider();
    expect(screen.getByTestId('cargando').textContent).toBe('true');

    await act(async () => {
      authApi.__emitAuthState(testUser);
    });

    await waitFor(() => {
      expect(screen.getByTestId('cargando').textContent).toBe('false');
    });
    expect(screen.getByTestId('usuario').textContent).toBe(testUser.email);
    expect(window.localStorage.getItem('keeptrip_has_session')).toBe('true');
  });

  it('never bounces on a cold-start transient null when a hint exists and the user rehydrates', async () => {
    window.localStorage.setItem('keeptrip_has_session', 'true');
    renderProvider();

    await act(async () => {
      authApi.__emitAuthState(null);
    });
    expect(screen.getByTestId('cargando').textContent).toBe('true');

    await act(async () => {
      mockAuthState.currentUser = testUser;
      authApi.__emitAuthState(testUser);
    });

    await waitFor(() => {
      expect(screen.getByTestId('usuario').textContent).toBe(testUser.email);
    });
    expect(screen.getByTestId('cargando').textContent).toBe('false');
  });

  it('sequence-guards interleaving: a stale late null cannot overwrite a newer user', async () => {
    window.localStorage.setItem('keeptrip_has_session', 'true');
    let resolveReady;
    auth.authStateReady.mockImplementation(() => new Promise((resolve) => { resolveReady = resolve; }));
    renderProvider();

    // seq 1: cold-start null -> suspends inside the settle loop (authStateReady pending).
    await act(async () => {
      authApi.__emitAuthState(null);
    });
    expect(screen.getByTestId('cargando').textContent).toBe('true');

    // seq 2: real user resolves while seq 1 is still pending.
    await act(async () => {
      mockAuthState.currentUser = testUser;
      authApi.__emitAuthState(testUser);
    });
    await waitFor(() => {
      expect(screen.getByTestId('usuario').textContent).toBe(testUser.email);
    });

    // seq 1 resumes now; the sequence guard must discard it.
    await act(async () => {
      resolveReady(null);
    });

    expect(screen.getByTestId('usuario').textContent).toBe(testUser.email);
    expect(screen.getByTestId('cargando').textContent).toBe('false');
  });

  it('commits a genuine signed-out null after the bounded settle window and clears the stale hint', async () => {
    window.localStorage.setItem('keeptrip_has_session', 'true');
    renderProvider();

    await act(async () => {
      authApi.__emitAuthState(null);
    });

    await waitFor(() => {
      expect(screen.getByTestId('cargando').textContent).toBe('false');
    }, { timeout: 6000 });
    expect(screen.getByTestId('usuario').textContent).toBe('null');
    expect(window.localStorage.getItem('keeptrip_has_session')).toBeNull();
  }, 10000);

  it('explicit logout removes the session hint, resets the profile and signs out once', async () => {
    window.localStorage.setItem('keeptrip_has_session', 'true');
    mockFirestoreState.getDocImpl = async () => ({
      exists: () => true,
      data: () => ({ displayName: 'Valeria H.', hasCompletedOnboarding: false }),
    });
    renderProvider();

    await act(async () => {
      authApi.__emitAuthState(testUser);
    });
    await waitFor(() => {
      expect(screen.getByTestId('usuario').textContent).toBe(testUser.email);
    });

    authApi.signOut.mockClear();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'logout' }));
    });

    await waitFor(() => {
      expect(screen.getByTestId('usuario').textContent).toBe('null');
    });
    expect(authApi.signOut).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('profile-name').textContent).toBe('none');
    expect(window.localStorage.getItem('keeptrip_has_session')).toBeNull();
  });

  it('tolerates a transient profile read failure: session survives and nothing is written back', async () => {
    mockFirestoreState.getDocImpl = async () => {
      const err = new Error('Missing or insufficient permissions.');
      err.code = 'permission-denied';
      throw err;
    };
    renderProvider();

    await act(async () => {
      authApi.__emitAuthState(testUser);
    });

    await waitFor(() => {
      expect(screen.getByTestId('profile-loading').textContent).toBe('false');
    });
    expect(screen.getByTestId('usuario').textContent).toBe(testUser.email);
    expect(authApi.signOut).not.toHaveBeenCalled();
    expect(setDoc).not.toHaveBeenCalled();
  });

  it('hydrates the profile from Firestore after the user commits', async () => {
    mockFirestoreState.getDocImpl = async () => ({
      exists: () => true,
      data: () => ({
        displayName: 'Valeria H.',
        birthCountry: 'CO',
        residenceCountry: 'ES',
        wishlist: [],
        hasCompletedOnboarding: true,
      }),
    });
    renderProvider();

    await act(async () => {
      authApi.__emitAuthState(testUser);
    });

    await waitFor(() => {
      expect(screen.getByTestId('profile-name').textContent).toBe('Valeria H.');
    });
    expect(getDoc).toHaveBeenCalled();
    expect(setDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ updatedAt: expect.any(Date), email: testUser.email }),
      { merge: true }
    );
  });

  it('keeps a single active subscription under React StrictMode', () => {
    render(
      <React.StrictMode>
        <AuthProvider>
          <Probe />
        </AuthProvider>
      </React.StrictMode>
    );
    expect(mockAuthState.listeners.size).toBe(1);
  });

  it('invalidates the in-flight settle loop when unmounted (no crash, no listener leak)', async () => {
    window.localStorage.setItem('keeptrip_has_session', 'true');
    let resolveReady;
    auth.authStateReady.mockImplementation(() => new Promise((resolve) => { resolveReady = resolve; }));
    const { unmount } = renderProvider();

    await act(async () => {
      authApi.__emitAuthState(null);
    });

    unmount();
    await act(async () => {
      resolveReady(null);
    });

    expect(mockAuthState.listeners.size).toBe(0);
  });

  it('wishlist helpers return sane defaults without an authenticated session', async () => {
    renderProvider();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'wishlist' }));
    });

    await waitFor(() => {
      expect(screen.getByTestId('wishlist-results').textContent).not.toBe('none');
    });
    const results = JSON.parse(screen.getByTestId('wishlist-results').textContent);
    expect(results.addInvalid).toBe(false);
    expect(results.removeMissing).toBe(false);
    expect(results.containsMissing).toBe(false);
  });
});
