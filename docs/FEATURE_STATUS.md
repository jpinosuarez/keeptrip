# 🚀 Keeptrip: Estado de Funcionalidades (Feature Inventory)
*Última actualización: 30/12/2026 — Versión `v1.1.0` · Etapa A.3 completado (`50a0818`, #93) · A.3b implementado en rama `fix/achievement-celebration-modal` (pendiente smoke test y merge).*

> Modo de producto: **Hobby / 100% Free** — `ENABLE_MONETIZATION = false` hasta aprobación explícita de producto. Sin paywalls, anuncios ni mensajes *"Próximamente"* de pago.

> **Escala del repositorio:** `429` archivos rastreados · `64` archivos `test`/`spec` (incl. e2e).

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

## 🔧 Trabajo actual — Etapa A (rama `fix/achievement-celebration-modal`)

- **`A.1a` — Completado (commit `58db46c`):** limpieza de 16 artefactos rastreados (raíz), `.gitignore`/`.clineignore` endurecidos, `ENABLE_WISHLIST` + `ENABLE_MONETIZATION = false` añadidos en `featureFlags.js`.
- **`A.1b-1` — Completado (commit `b8f5f13`):** `.clinerules`, `CLAUDE.md` y `README.md` alineados al estándar JPS.
- **`A.1b-2` — Completado (commit `55f3254`):** `docs/AI_AGENT_CONTEXT.md` y `docs/FEATURE_STATUS.md`.
- **`A.1c` — Completado:** `memory-bank/` (6 archivos) — `A.1c-1` (`73b5b97`) y `A.1c-2` (`fdc888f`); limpieza final de notas `A.1c` en este commit de polish (pre-PR).
- **`A.2` — Completado (squash `cc6a862`, PR #92, 30/12/2026):** fix raíz de cierres de sesión en `AuthContext.jsx` (guarda de secuencia `authSeqRef` + espera acotada y cancelable sobre `authStateReady()`, `keeptrip_has_session` solo se limpia cuando la resolución es limpia y sin usuario, `lastProfileUidRef` reiniciado, hidratación de perfil no destructiva). `AuthContext.test.jsx` (10 tests); `52/52` archivos unitarios (`439 passed / 1 skipped`); humo validado en local y Staging (Kill Switch visible y operativo); desplegado en Staging y Producción.
- **`A.3` — Completado (squash `50a0818`, PR #93, 30/12/2026):** contrato de cierre de *Cancelar* en el editor legacy `EdicionModal.jsx` (pre-squash `22962eb`: guarda de cierre único sin borrado previo de estado, `if (!viaje) return null`, `type="button"` + `data-testid`) y 6 correcciones `no-undef` (`formData` → `headerFormData`); `EdicionModal.test.jsx` (6/6) y regresión `EditorFocusPanel.test.jsx` limpia (10 passed | 1 skipped). El editor legacy queda desmontado en producción y el editor activo `EditorFocusPanel.jsx` fue verificado en Staging (30/12/2026). **Sin despliegue necesario.** El total de ESLint se remedirá en A.4.
- **`A.3b` — Implementado en rama (pendiente smoke test en Staging + PR y squash-merge) — `fix/achievement-celebration-modal`:** `A.3b-1a` (`23ab02e`) modal de celebración acotado (`maxHeight: min(90dvh, 720px)` + `overflow-y: auto` interno), cabecera sticky con cierre >= 44x44px y CTA fuera del scroll, padding con *safe-area*, Escape/backdrop/`role="dialog"`/`aria-modal`, *prefers-reduced-motion* vía `useSyncExternalStore` + `matchMedia`, confetti cancelable; persistencia *visto una vez* por `uid` (`keeptrip_seen_achievements_<uid>`) con sincronización Híbrida no destructiva a Firestore (`usuarios/{uid}.celebratedAchievements`, `getDoc` con guarda `ok`, escritura única agrupada al descartar, deduplicación de nivel solo en subidas, clave legacy eliminada sin migrar) y `resetSeenState(uid)` como base para A.5. `A.3b-1b` (`69b3c0e`) añade 26 tests (**32/32** dirigidos con `CountryEmblem.test.jsx`), ESLint `0/0` y build verde. `A.3b-2` refresca la documentación y añade la regla `[DX-AUTO-01]` en `.clinerules`.
- **`A.4` — Siguiente:** `<EmptyState />` unificado, fix `/map` con solo Wishlist, paridad de ancho/estilo en la barra de filtros de `/trips`, `npm run verify` (lint + paridad de 13 JSON `es`/`en` + grep anti-copy prohibido + imports relativos profundos), reconciliación `400px` vs `420px` en la documentación y remedición completa de `npm run lint` (deuda previa `37` errores / `7` warnings; `A.3-1` ya corrigió 6 `no-undef` en `EdicionModal.jsx` — no asumir un total nuevo sin medir). Añadir hallazgos de Staging (30/12/2026): overflow de `TravelStatsWidget` en Home (`'3.446 km'` partido en dos líneas y CTA recortado) y recorte inferior leve en las tarjetas *"Aventuras recientes"* (corregir en A.4 o diferir al Bloque 4.6 si requiere rediseño).
- **`A.5` — Siguiente (P2, fin de la Etapa A antes de la Etapa B / Bloque 3.2):** auditoría y ampliación de herramientas DX (`src/shared/dev/`, `DevFloatingMenu`, `seedDevData`, `useDevGodMode`, conmutador de persona, `window.__test_*`); reconciliar el acceso local entre la configuración de fundador (`VITE_FOUNDER_UID` / `VITE_ADMIN_EMAILS`) y el usuario de desarrollo del emulador sin debilitar las reglas de Staging/Prod; separar el simulador DX local (L0–L4 simulados, reset de logros/onboarding, disparar N logros para QA de scroll, perfiles vacío/Wishlist/power-user) de los controles operativos reales; verificar que `ENABLE_DEV_TOOLS` se elimina por completo (0 bytes) en el bundle de producción; evaluar mover `firebase-tools` a `devDependencies` y actualizar `caniuse-lite`. *(Neutral: sin valores personales de correo/UID en el Markdown del repositorio.)*
- **`A.5b` — Siguiente (P2, higiene manual de Git, ~15–20 min, antes de la Etapa B / Bloque 3.2):** poda manual de ramas históricas locales/remotas (`git fetch --all --prune`, clasificar fusionadas y no fusionadas, crear tags `archive/<rama>` para las no fusionadas con historia útil antes de borrarlas). **Ramas protegidas (NO borrar):** `main`, `feat/on-this-day-memories` (WIP del Bloque 3.2) y cualquier rama activa de `release-please`.
- **`Release Gate` (`release-please`):** no cortar versión tras A.2 (hotfix de Prod sobre `v1.1.0`) ni tras A.3 por separado. Fusionar la PR rodante de `release-please` solo después de cerrar **A.3 + A.3b + A.4**, ejecutando `git pull --ff-only origin main` (con `main` actualizado, paso manual del Director) antes del despliegue final a Prod para sincronizar `__APP_VERSION__` y `CHANGELOG.md`.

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
