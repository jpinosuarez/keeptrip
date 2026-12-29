const isE2EInvitationsEnabled = import.meta.env.VITE_E2E_ENABLE_INVITATIONS === 'true';
const isE2EImmersiveViewerEnabled = import.meta.env.VITE_E2E_ENABLE_IMMERSIVE_VIEWER === 'true';

export const ENABLE_IMMERSIVE_VIEWER = isE2EImmersiveViewerEnabled;
// Canonical Documentary/Editorial Trip Viewer (Block 2.1). Always ON: the
// modern editorial experience is the single viewer for /trips/:id.
export const ENABLE_DOCUMENTARY_VIEWER = true;
export const ENABLE_INVITATIONS = isE2EInvitationsEnabled;
export const ENABLE_GAMIFICATION = true;
export const ENABLE_WEATHER_API = false;
export const ENABLE_ONBOARDING = true;
// Block 2.2: Dual-view Digital Travel Archive (Grid + List) with 5D filters.
export const ENABLE_TRIPS_LIST_VIEW = true;
// Block 2.3: Deep Travel Statistics Page ("Estadísticas de Viaje") at /hub.
export const ENABLE_TRAVEL_STATS = true;
// Block 2.5: Lightweight Wishlist ("Lista de Deseos / Bucket List") for
// countries and cities, stored on the user profile (never on `viajes`).
// Kept as a standalone named export for backward compatibility: it is consumed
// as a named import by `src/app/layout/AppModalsManager.jsx` and
// `src/pages/trips/ui/TripsPage.jsx` via `@shared/config` (`export *`).
export const ENABLE_WISHLIST = true;
// Hobby / 100% Free app mode: monetization is FROZEN. Keep `false` until
// explicit product sign-off flips this flag. No consumer reads it yet.
export const ENABLE_MONETIZATION = false;
// DEV-only tooling (data seeder + persona switcher). Hard-gated by
// `import.meta.env.DEV`, which Vite statically replaces with `false` in
// production builds so every consumer is tree-shaken out (zero leaked bytes).
export const ENABLE_DEV_TOOLS = Boolean(import.meta.env.DEV);

export const FEATURE_FLAGS = {
  ENABLE_IMMERSIVE_VIEWER,
  ENABLE_DOCUMENTARY_VIEWER,
  ENABLE_INVITATIONS,
  ENABLE_GAMIFICATION,
  ENABLE_WEATHER_API,
  ENABLE_ONBOARDING,
  ENABLE_TRIPS_LIST_VIEW,
  ENABLE_TRAVEL_STATS,
  ENABLE_WISHLIST,
  ENABLE_MONETIZATION,
  ENABLE_DEV_TOOLS,
};

