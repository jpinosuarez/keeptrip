# 🚀 Keeptrip: Estado de Funcionalidades (Feature Inventory)
*Última actualización: 31/12/2026 — Versión `v1.1.0` · A.3b fusionado (`9266c3e`, #94) · Etapa A.4 completa en rama `chore/a4-polish-verify-and-lint` (pendiente PR, smoke test en Staging y squash-merge).*

> Modo de producto: **Hobby / 100% Free** — `ENABLE_MONETIZATION = false` hasta aprobación explícita de producto. Sin paywalls, anuncios ni mensajes *"Próximamente"* de pago.

> **Escala del repositorio:** `434` archivos rastreados · `66` archivos `test`/`spec` (incl. e2e) · **ESLint `0/0`** · **`npm run verify` 4/4** · `npm run test:unit` 57/57 (482 passed | 1 skipped) · `npm run build` exit 0.

## ✅ Roadmap completado (hasta `v1.1.0` — 11 bloques)

| Bloque | Descripción | Fecha |
| :--- | :--- | :--- |
| `1.0` | Optimización de `.clinerules`, `.clineignore` y Contexto IA | 23/10/2026 |
| `1.1` | Fix de hidratación de fechas en `EdicionModal` | 23/10/2026 |
| `1.2` | Superposición de fechas en paradas / Day Trips | 23/10/2026 |
| `1.3` | Optimización de fluidez de scroll (60fps) y Lighthouse | 26/10/2026 |
| `2.0` | Onboarding (*Raíces y Base*) + País Natal/Residencia en Mapa | 02/11/2026 |
| `2.1` | Visor de viajes en pantalla completa (*Scrollytelling*) | 03/11/2026 |
| `2.2` | Modo Lista + Filtros avanzados en `TripsPage` | 03/11/2026 |
| `2.3` | Panel profundo de estadísticas (*"Estadísticas de Viaje"* en `/hub`) | 04/11/2026 |
| `2.4` | Crónica micro por parada + flujo de fotos + fix cierre de editor | 06/11/2026 |
| `2.5` | Wishlist / Bucket List en Mapa | 08/11/2026 |
| `3.1` | Gamificación 2.0: Hub *"Progreso"*, 195 Emblemas GIS 3D, 53 Insignias Duales y Color de Conquista | 11/11/2026 |

> **Nota de fechas:** `CHANGELOG.md` registra el tag automático de `v1.1.0` con fecha `2026-10-21` (release-please); las fechas de la tabla reflejan el cierre documentado de cada bloque del Roadmap v2 (23/10/2026–11/11/2026).

## 🎚️ Feature Flags activos (`src/shared/config/featureFlags.js`)

| Flag | Valor | Notas |
| :--- | :---: | :--- |
| `ENABLE_IMMERSIVE_VIEWER` | env E2E | Activado por `VITE_E2E_ENABLE_IMMERSIVE_VIEWER='true'` |
| `ENABLE_DOCUMENTARY_VIEWER` | ✅ `true` | Visor editorial canónico en `/trips/:id` |
| `ENABLE_INVITATIONS` | env E2E | Activado por `VITE_E2E_ENABLE_INVITATIONS='true'` |
| `ENABLE_GAMIFICATION` | ✅ `true` | Gamificación 2.0 / Hub `/hub` |
| `ENABLE_WEATHER_API` | ❌ `false` | API de clima desactivada |
| `ENABLE_ONBOARDING` | ✅ `true` | Onboarding 4 pasos |
| `ENABLE_TRIPS_LIST_VIEW` | ✅ `true` | Vista de lista + filtros |
| `ENABLE_TRAVEL_STATS` | ✅ `true` | Estadísticas profundas |
| `ENABLE_WISHLIST` | ✅ `true` | Wishlist / Bucket List |
| `ENABLE_MONETIZATION` | ❌ `false` | **Hobby / 100% Free** — congelada |
| `ENABLE_DEV_TOOLS` | solo dev | `import.meta.env.DEV` |

## 🔧 Trabajo actual — Etapa A (rama `chore/a4-polish-verify-and-lint`)

- **`A.1a` — Completado (commit `58db46c`):** limpieza de 16 artefactos rastreados (raíz), `.gitignore`/`.clineignore` endurecidos, `ENABLE_WISHLIST` + `ENABLE_MONETIZATION = false` añadidos en `featureFlags.js`.
- **`A.1b-1` — Completado (commit `b8f5f13`):** `.clinerules`, `CLAUDE.md` y `README.md` alineados al estándar JPS.
- **`A.1b-2` — Completado (commit `55f3254`):** `docs/AI_AGENT_CONTEXT.md` y `docs/FEATURE_STATUS.md`.
- **`A.1c` — Completado:** `memory-bank/` (6 archivos) — `A.1c-1` (`73b5b97`) y `A.1c-2` (`fdc888f`); limpieza final de notas `A.1c` en este commit de polish (pre-PR).
- **`A.2` — Completado (squash `cc6a862`, PR #92, 30/12/2026):** fix raíz de cierres de sesión en `AuthContext.jsx` (guarda de secuencia `authSeqRef` + espera acotada y cancelable sobre `authStateReady()`, `keeptrip_has_session` solo se limpia cuando la resolución es limpia y sin usuario, `lastProfileUidRef` reiniciado, hidratación de perfil no destructiva). `AuthContext.test.jsx` (10 tests); `52/52` archivos unitarios (`439 passed / 1 skipped`); humo validado en local y Staging (Kill Switch visible y operativo); desplegado en Staging y Producción.
- **`A.3` — Completado (squash `50a0818`, PR #93, 30/12/2026):** contrato de cierre de *Cancelar* en el editor legacy `EdicionModal.jsx` (pre-squash `22962eb`: guarda de cierre único sin borrado previo de estado, `if (!viaje) return null`, `type="button"` + `data-testid`) y 6 correcciones `no-undef` (`formData` → `headerFormData`); `EdicionModal.test.jsx` (6/6) y regresión `EditorFocusPanel.test.jsx` limpia (10 passed | 1 skipped). El editor legacy queda desmontado en producción y el editor activo `EditorFocusPanel.jsx` fue verificado en Staging (30/12/2026). **Sin despliegue necesario.** El total de ESLint se remedirá en A.4.
- **`A.3b` — Completado (squash `9266c3e`, PR #94):** modal de celebración acotado (`maxHeight: min(90dvh, 720px)` + `overflow-y: auto` interno), cabecera sticky con cierre >= 44x44px y CTA fuera del scroll, padding con *safe-area*, Escape/backdrop/`role="dialog"`/`aria-modal`, *prefers-reduced-motion* vía `useSyncExternalStore` + `matchMedia`, confetti cancelable; persistencia *visto una vez* por `uid` (`keeptrip_seen_achievements_<uid>`) con sincronización Híbrida no destructiva a Firestore (`usuarios/{uid}.celebratedAchievements`, `getDoc` con guarda `ok`, escritura única agrupada al descartar, deduplicación de nivel solo en subidas, clave legacy eliminada sin migrar) y `resetSeenState(uid)` como base para A.5; 26 tests (`CelebrationQueue.test.jsx` 10 + `useAchievements.test.js` 16).
- **`A.4` — Completa en rama (pendiente PR, smoke test en Staging y squash-merge):** ESLint `0/0` en todo el repo; `npm run verify` 4/4 (`scripts/verify.mjs`: lint + paridad 13 JSON `es`/`en` con `_one`/`_other` + anti-copy + imports profundos); `<EmptyState />` unificado (`max-w-[420px]`, tonos accent/teal/charcoal) + guarda de hidratación en `/map` + paridad de barra de búsqueda en `/trips`; Home `TravelStatsWidget` (`"3.446 km"` en una línea + CTA móvil seguro); `[BUG-I18N-BADGES-01]` resuelto (53/53 insignias en `es`/`en`, plurales, `🎯` eliminado); `useAchievements.js` con imports estáticos; reconciliación `400px → 420px`. *"Aventuras recientes"* recorte inferior diferido al **Bloque 4.6**. Commits `f508894` → `57d4726`.
- **`A.5` — Siguiente (P2, fin de la Etapa A antes de la Etapa B / Bloque 3.2):** auditoría y ampliación de herramientas DX (`src/shared/dev/`, `DevFloatingMenu`, `seedDevData`, `useDevGodMode`, conmutador de persona, `window.__test_*`); reconciliar el acceso local entre la configuración de fundador (`VITE_FOUNDER_UID` / `VITE_ADMIN_EMAILS`) y el usuario de desarrollo del emulador sin debilitar las reglas de Staging/Prod; separar el simulador DX local (L0–L4 simulados, reset de logros/onboarding, disparar N logros para QA de scroll, perfiles vacío/Wishlist/power-user) de los controles operativos reales; verificar que `ENABLE_DEV_TOOLS` se elimina por completo (0 bytes) en el bundle de producción; evaluar mover `firebase-tools` a `devDependencies` y actualizar `caniuse-lite`. *(Neutral: sin valores personales de correo/UID en el Markdown del repositorio.)*
- **`A.5b` — Siguiente (P2, higiene manual de Git, ~15–20 min, antes de la Etapa B / Bloque 3.2):** poda manual de ramas históricas locales/remotas (`git fetch --all --prune`, clasificar fusionadas y no fusionadas, crear tags `archive/<rama>` para las no fusionadas con historia útil antes de borrarlas). **Ramas protegidas (NO borrar):** `main`, `feat/on-this-day-memories` (WIP del Bloque 3.2) y cualquier rama activa de `release-please`.
- **`A.5c` — Siguiente (P2, auditoría y limpieza legacy en 4 oleadas; regla "Frozen ≠ Legacy"):** **Oleada 1** código muerto (`EdicionModal.jsx`, `LevelUpModal.jsx`, migrar el último consumidor de `EmptyStateCard.jsx` en `CountryEmblemGrid.jsx:169` y eliminarlo); **Oleada 2** FSD/herramientas/duplicados (8 imports profundos → alias, `TravelStatsWidget.test.jsx` duplicado, `[DEUDA-A11Y-SCHEMA-01]`, punto ciego de ESLint con `Icon` desestructurado); **Oleada 3** descubrimiento (exports/deps/keys i18n muertos, flags consolidadas, dos IDs internos de navegación en `Sidebar.jsx:51,316`); **Oleada 4** pulido (iconos de `<EmptyState />`, topes `400px` residuales, caso intra-ruta `/trips -> /trips?country=IT`).
- **`Release Gate` (`release-please`):** una vez que `chore/a4-polish-verify-and-lint` se fusione (squash) a `main`, la CI esté verde y el smoke test en Staging pase, la PR rodante de `release-please` queda **lista para fusionar** (`git checkout main && git pull --ff-only origin main` antes del despliegue final a Prod para sincronizar `__APP_VERSION__` y `CHANGELOG.md` — paso manual del Director). **A.5, A.5b y A.5c no bloquean el corte de versión.**

## ⏸️ En pausa y congelado

- **Bloque 3.2** (*On This Day* / Cápsula del Tiempo): en pausa; el avance está guardado en la rama `feat/on-this-day-memories`.
- **Monetización (Bloques 4.1 y 4.2):** congelada (`ENABLE_MONETIZATION = false`). Sin paywalls, anuncios ni mensajes *"Próximamente"* de pago.

## 🗺️ Roadmap futuro (Etapa D y Backlog — neutral, sin detalles personales/legales)

### Etapa D (lanzamiento móvil y producto)
- Android / Google Play **gratis** + **Capacitor** como estándar móvil multiplataforma.
- Rutas públicas `/privacy`, `/terms`, `/impressum`, `/delete-account` (con borrado en cascada).
- Landing v2.0 *Beta Gratuita* + límites FinOps.

### Bloques de alcance conocido
- **Bloque 3.3:** Co-autoría Nivel 2, estabilización de IDs permanentes y `uploadedBy`, Stories 9:16/4:5 y portadas generativas *(requiere actualizar `storage.rules`, que hoy restringe `usuarios/{userId}/**` solo al owner)*.
- **Bloque 3.4:** Enlace público de solo lectura `/share/trip/:token` *(también depende de actualizar `storage.rules`)*.
- **Bloque 3.5:** Círculo de Amigos / Exploradores (opcional).
- **Bloque 4.3:** Notas de voz de 30s (WebM/Opus, < 150 KB).
- **Bloque 4.4:** Bóveda Personal (exportación PDF + GPX/GeoJSON).
- **Bloque 4.5 (Modo Ligero Free):** Panel `/admin` operativo (Kill Switch L0–L4, flags y conteos agregados).
- **Bloque 4.6:** Gran Ensamblaje UI/UX v2.0 (`<PageLayout>`, rediseño Dashboard/Sidebar/Header) + Modo Oscuro.
- **Bloque 5.1:** Auditoría de tono (es/en) + expansión i18n `de` / `pt`.

### Backlog futuro (ideas)
- `[IDEA-EXIF-01]`: fecha EXIF pasiva (sin GPS).
- `[IDEA-PLANNER-01]`: modo planificador (`status: 'planned'`).
- `[IDEA-REWARDS-01]`: recompensas solo tras habilitar monetización.
