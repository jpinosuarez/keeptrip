/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';

import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { auth, db, googleProvider, isEmulator } from '@shared/firebase';
import { normalizeCountryCode } from '@shared/lib/utils/countryUtils';
import {
  normalizeWishlistItem,
  wishlistKey,
  isInWishlist,
} from '@shared/lib/wishlist/wishlistUtils';

const SESSION_HINT_KEY = 'keeptrip_has_session';
// Bounded rehydration window for the cold-start transient-null settle. We wait
// on the SDK truth (authStateReady + bounded polling) instead of a single fixed
// timer, so a stale `null` can never be committed over a real session, but a
// genuinely expired session still settles to the sign-in screen instead of an
// infinite loader.
const AUTH_SETTLE_MAX_MS = 2000;
const AUTH_SETTLE_POLL_MS = 150;

const defaultAuthContext = {
  user: null,
  usuario: null,
  userProfile: null,
  loadingProfile: false,
  cargando: false,
  isAdmin: false,
  login: async () => {},
  logout: () => {},
  updateUserProfile: async () => {},
  actualizarPerfilUsuario: async () => {},
  // Block 2.5 wishlist API (no-op defaults so consumers never crash).
  agregarAWishlist: async () => false,
  eliminarDeWishlist: async () => false,
  estaEnWishlist: () => false,
};

const AuthContext = createContext(defaultAuthContext);

const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

export const useAuth = () => useContext(AuthContext);

const readSessionHint = () => {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === 'true';
  } catch {
    return false;
  }
};

const writeSessionHint = () => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSION_HINT_KEY, 'true');
  } catch {
    // Ignore storage errors in restricted contexts
  }
};

const clearSessionHint = () => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // Ignore storage errors in restricted contexts
  }
};

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const isAdmin = useMemo(() => {
    if (!usuario?.email) return false;
    return ADMIN_EMAILS.includes(usuario.email.toLowerCase());
  }, [usuario]);

  // Monotonic sequence for auth events: only the LATEST emission may commit a
  // state change. A slower/stale callback (e.g. a cold-start transient `null`)
  // can never overwrite a newer resolved session (lost-update race guard).
  const authSeqRef = useRef(0);
  // Tracks the last uid whose profile we started hydrating, so `loadingProfile`
  // only flips back to true when the identity actually changes (prevents a stuck
  // loader on same-user token refreshes without a setState-in-effect).
  const lastProfileUidRef = useRef(null);
  // Whether the initial auth resolution has settled. Used only to bound the
  // cold-start grace window; later transient nulls are genuine sign-outs.
  const hasSettledAuthRef = useRef(false);

  const login = useCallback(async () => {
    const testEmail = import.meta.env.VITE_EMULATOR_TEST_EMAIL;
    const testPassword = import.meta.env.VITE_EMULATOR_TEST_PASSWORD;

    try {
      if (isEmulator && testEmail && testPassword) {
        await signInWithEmailAndPassword(auth, testEmail, testPassword);
        return;
      }

      if (isEmulator) {
        console.warn('[Auth] modo emulador activo: signInWithPopup puede no funcionar. Usa VITE_EMULATOR_TEST_EMAIL/PASSWORD.');
      }

      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error al autenticar:", error);
    }
  }, []);

  const logout = useCallback(() => {
    // The session hint is removed ONLY on explicit sign-out. A transient `null`
    // from Firebase rehydration never clears it, so the cold-start guard can
    // still wait for a real session to resurface.
    clearSessionHint();
    setUserProfile(null);
    setLoadingProfile(false);
    // No settle grace on explicit sign-out: commit the resulting `null` at once.
    hasSettledAuthRef.current = true;
    lastProfileUidRef.current = null;
    return signOut(auth);
  }, []);

  const updateUserProfile = useCallback(async (partialDataOrName, photoArg) => {
    const partialData = typeof partialDataOrName === 'string'
      ? { displayName: partialDataOrName, photoURL: photoArg }
      : (partialDataOrName || {});

    // Optimistic update of local userProfile
    setUserProfile((prev) => ({
      ...(prev || {}),
      ...partialData,
    }));

    if (auth.currentUser) {
      if (partialData.hasCompletedOnboarding && typeof window !== 'undefined') {
        try {
          localStorage.setItem(`keeptrip_onboarded_${auth.currentUser.uid}`, 'true');
        } catch {
          // Ignore storage errors in restricted contexts
        }
      }

      if (partialData.displayName !== undefined || partialData.photoURL !== undefined) {
        try {
          await updateProfile(auth.currentUser, {
            ...(partialData.displayName !== undefined ? { displayName: partialData.displayName } : {}),
            ...(partialData.photoURL !== undefined ? { photoURL: partialData.photoURL } : {}),
          });
          setUsuario({ ...auth.currentUser });
        } catch (err) {
          console.warn('Error updating Firebase Auth profile:', err?.message || err);
        }
      }

      try {
        const { doc, setDoc } = await import('firebase/firestore');
        const perfilRef = doc(db, 'usuarios', auth.currentUser.uid);
        await setDoc(perfilRef, {
          ...partialData,
          updatedAt: new Date(),
        }, { merge: true });
        return true;
      } catch (error) {
        console.error('Error actualizando perfil en Firestore:', error);
        return false;
      }
    }
    return true;
  }, []);

  const actualizarPerfilUsuario = useCallback(async (nombre, fotoURL) => {
    return updateUserProfile(nombre, fotoURL);
  }, [updateUserProfile]);

  // ── Wishlist (Block 2.5): stored on usuarios/{uid}.wishlist ──────────────
  // A ref mirrors the latest array so rapid successive taps compute from the
  // freshest value (no stale closures, no extra Firestore reads).
  const wishlistRef = useRef([]);

  useEffect(() => {
    wishlistRef.current = Array.isArray(userProfile?.wishlist) ? userProfile.wishlist : [];
  }, [userProfile]);

  const persistWishlist = useCallback(async (nextItems) => {
    const safeNext = Array.isArray(nextItems) ? nextItems : [];
    wishlistRef.current = safeNext;
    setUserProfile((prev) => ({ ...(prev || {}), wishlist: safeNext }));

    if (!auth.currentUser) return true;
    try {
      const { doc, setDoc } = await import('firebase/firestore');
      const perfilRef = doc(db, 'usuarios', auth.currentUser.uid);
      await setDoc(perfilRef, { wishlist: safeNext, updatedAt: new Date() }, { merge: true });
      return true;
    } catch (error) {
      console.error('Error persisting wishlist:', error);
      return false;
    }
  }, []);

  const agregarAWishlist = useCallback(async (item) => {
    const normalized = normalizeWishlistItem(item);
    if (!normalized) return false;
    const current = wishlistRef.current;
    const key = wishlistKey(normalized);
    // Idempotent: adding an existing destination is a no-op.
    if (current.some((existing) => wishlistKey(existing) === key)) return true;
    return persistWishlist([...current, normalized]);
  }, [persistWishlist]);

  const eliminarDeWishlist = useCallback(async (idOrIds) => {
    const ids = Array.isArray(idOrIds) ? idOrIds : [idOrIds];
    const idSet = new Set(ids.filter(Boolean));
    if (idSet.size === 0) return false;
    const current = wishlistRef.current;
    const next = current.filter((item) => !idSet.has(item.id));
    if (next.length === current.length) return false;
    return persistWishlist(next);
  }, [persistWishlist]);

  const estaEnWishlist = useCallback((codeOrCity) => {
    const current = wishlistRef.current;
    if (!codeOrCity) return false;
    if (typeof codeOrCity === 'string') {
      const value = codeOrCity.trim().toLowerCase();
      if (!value) return false;
      const norm = normalizeCountryCode(codeOrCity);
      return current.some(
        (item) =>
          (norm && normalizeCountryCode(item.paisCodigo) === norm) ||
          String(item.nombre || '').trim().toLowerCase() === value
      );
    }
    return isInWishlist(current, codeOrCity);
  }, []);

  // ── Auth listener: commits ONLY the latest, settled truth ─────────────────
  // Bounded settle-wait replaces the old fixed 1200 ms timer: we wait on the
  // SDK truth (authStateReady + bounded polling) so a stale `null` can never
  // overwrite a real session, while a genuinely expired session still resolves
  // quickly instead of stalling an infinite loader.
  useEffect(() => {
    let mounted = true;

    const isInvalidated = (seq) => !mounted || seq !== authSeqRef.current;

    const waitForAuthUser = async (seq) => {
      let authReadySucceeded = false;

      if (auth.currentUser) return { user: auth.currentUser, authReadySucceeded: true };

      if (typeof auth.authStateReady === 'function') {
        try {
          await auth.authStateReady();
          authReadySucceeded = true;
        } catch {
          // Transient storage/offline error: do not guess the session is gone.
          authReadySucceeded = false;
        }
        if (isInvalidated(seq)) return null;
        if (auth.currentUser) return { user: auth.currentUser, authReadySucceeded };
      }

      const deadline = Date.now() + AUTH_SETTLE_MAX_MS;
      while (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, AUTH_SETTLE_POLL_MS));
        if (isInvalidated(seq)) return null;
        if (auth.currentUser) return { user: auth.currentUser, authReadySucceeded };
      }

      return { user: null, authReadySucceeded };
    };

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!mounted) return;
      const seq = ++authSeqRef.current;

      let resolvedUser = currentUser;

      // Cold-start transient-null guard: Firebase can emit a momentary `null`
      // while rehydrating a persisted token on reload. Wait (bounded) for the
      // SDK truth instead of committing an immediate sign-out. The sequence
      // token guarantees a stale invocation can never overwrite a newer user.
      if (!resolvedUser && !hasSettledAuthRef.current && readSessionHint()) {
        const settled = await waitForAuthUser(seq);
        if (isInvalidated(seq)) return;
        if (settled?.user) {
          resolvedUser = settled.user;
        } else if (settled?.authReadySucceeded) {
          // The SDK determined there is genuinely no persisted session; drop
          // the stale hint so the next cold boot does not stall 2 s for nothing.
          clearSessionHint();
        }
      }

      if (isInvalidated(seq)) return;
      hasSettledAuthRef.current = true;

      if (resolvedUser) {
        if (lastProfileUidRef.current !== resolvedUser.uid) {
          lastProfileUidRef.current = resolvedUser.uid;
          setLoadingProfile(true);
        }
        setUsuario(resolvedUser);
        setCargando(false);
        // Persist the session hint ONLY when a real user resolves; removal
        // happens exclusively inside the explicit logout().
        writeSessionHint();
      } else {
        lastProfileUidRef.current = null;
        setUsuario(null);
        setCargando(false);
        setUserProfile(null);
        setLoadingProfile(false);
      }
    });

    return () => {
      mounted = false;
      // Invalidate any in-flight settle loop so it cannot commit after cleanup.
      authSeqRef.current += 1;
      unsubscribe();
    };
  }, []);

  // ── Profile hydration / upsert (out of the auth listener) ─────────────────
  // Runs after `usuario` commits. Depends on PRIMITIVE fields (not the object
  // reference) so same-user token refreshes never re-trigger a hydrate. A
  // failed `getDoc` is NON-destructive: we never overwrite Firestore profile
  // fields with Google values or `null`, and we fall back to the local
  // onboarding hint so offline boots do not re-trigger onboarding.
  const uid = usuario?.uid;
  const usuarioDisplayName = usuario?.displayName || '';
  const usuarioEmail = usuario?.email || '';
  const usuarioPhotoURL = usuario?.photoURL || '';

  useEffect(() => {
    if (!uid) return undefined;

    let cancelled = false;

    (async () => {
      const { doc, getDoc, setDoc } = await import('firebase/firestore');
      const perfilRef = doc(db, 'usuarios', uid);

      let snapData = null;
      let readSucceeded = false;
      try {
        const snap = await getDoc(perfilRef);
        readSucceeded = true;
        if (snap.exists()) {
          snapData = snap.data();
        }
      } catch (e) {
        console.warn('Error reading user profile:', e?.message || e);
      }

      if (cancelled) return;

      const storedOnboarded = (() => {
        try {
          return typeof window !== 'undefined' &&
            window.localStorage.getItem(`keeptrip_onboarded_${uid}`) === 'true';
        } catch {
          return false;
        }
      })();

      const hasCompletedOnboarding = readSucceeded
        ? Boolean(snapData?.hasCompletedOnboarding)
        : storedOnboarded;

      if (hasCompletedOnboarding && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(`keeptrip_onboarded_${uid}`, 'true');
        } catch {
          // Ignore storage errors in restricted contexts
        }
      }

      if (!cancelled) {
        setUserProfile((prev) => {
          if (!readSucceeded) {
            // Non-destructive offline/transient fallback: keep any cached
            // profile values, only backfill the auth fields.
            return {
              displayName: prev?.displayName || usuarioDisplayName || '',
              email: usuarioEmail || prev?.email || '',
              photoURL: prev?.photoURL || usuarioPhotoURL || '',
              birthCountry: prev?.birthCountry ?? null,
              birthCity: prev?.birthCity ?? null,
              residenceCountry: prev?.residenceCountry ?? null,
              baseCity: prev?.baseCity ?? null,
              wishlist: Array.isArray(prev?.wishlist) ? prev.wishlist : [],
              hasCompletedOnboarding: Boolean(prev?.hasCompletedOnboarding) || hasCompletedOnboarding,
            };
          }
          return {
            displayName: snapData?.displayName || usuarioDisplayName || '',
            email: usuarioEmail || '',
            photoURL: snapData?.photoURL || usuarioPhotoURL || '',
            birthCountry: snapData?.birthCountry || null,
            birthCity: snapData?.birthCity || null,
            residenceCountry: snapData?.residenceCountry || null,
            baseCity: snapData?.baseCity || null,
            wishlist: Array.isArray(snapData?.wishlist) ? snapData.wishlist : [],
            hasCompletedOnboarding,
          };
        });
      }

      // CRITICAL: never write back when the read failed. Otherwise a transient
      // offline / permission-denied read could clobber a custom Firestore
      // displayName/photoURL with Google values or `null`.
      if (readSucceeded) {
        try {
          await setDoc(perfilRef, {
            displayName: snapData?.displayName || usuarioDisplayName || null,
            email: usuarioEmail || null,
            photoURL: snapData?.photoURL || usuarioPhotoURL || null,
            updatedAt: new Date()
          }, { merge: true });
        } catch (err) {
          console.warn('No se pudo escribir perfil en Firestore:', err?.message || err);
        }
      }

      if (!cancelled) {
        setLoadingProfile(false);
      }
    })().catch((err) => {
      console.warn('No se pudo hidratar el perfil:', err?.message || err);
      if (!cancelled) {
        setLoadingProfile(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [uid, usuarioDisplayName, usuarioEmail, usuarioPhotoURL]);


  // Dev/test helpers (exposed in dev mode or when VITE_ENABLE_TEST_LOGIN === 'true')
  const enableTestHelpers =
    typeof window !== 'undefined' &&
    (import.meta.env.DEV || import.meta.env.VITE_ENABLE_TEST_LOGIN === 'true');

  if (enableTestHelpers) {
    window.__test_signInWithEmail = async ({ email, password }) => {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        return true;
      } catch (err) {
        console.error('🧪 test signIn failed', err);
        return false;
      }
    };
    window.__test_signOut = async () => signOut(auth);
    window.__test_auth = auth;

    // Helper to create a Firestore document from the browser (uses current auth session)
    window.__test_createDoc = async (fullPath, documentData) => {
      try {
        const { doc, setDoc } = await import('firebase/firestore');
        const ref = doc(db, fullPath);
        await setDoc(ref, documentData, { merge: true });
        return true;
      } catch (err) {
        console.error('🧪 test createDoc failed', err);
        return false;
      }
    };

    // Helper to read a Firestore document from the browser (uses current auth session)
    window.__test_readDoc = async (fullPath) => {
      try {
        const { doc, getDoc } = await import('firebase/firestore');
        const ref = doc(db, fullPath);
        const snap = await getDoc(ref);
        return snap.exists() ? snap.data() : null;
      } catch (err) {
        console.error('🧪 test readDoc failed', err);
        return null;
      }
    };
  }

  const value = useMemo(() => ({
    usuario,
    user: usuario,
    userProfile,
    loadingProfile,
    login,
    logout,
    updateUserProfile,
    actualizarPerfilUsuario,
    agregarAWishlist,
    eliminarDeWishlist,
    estaEnWishlist,
    cargando,
    isAdmin,
  }), [usuario, userProfile, loadingProfile, login, logout, updateUserProfile, actualizarPerfilUsuario, agregarAWishlist, eliminarDeWishlist, estaEnWishlist, cargando, isAdmin]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};