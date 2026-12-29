# 🚀 Keeptrip: Estado de Funcionalidades (Feature Inventory)
*Última actualización: 29/12/2026 — Versión `v1.1.0` · Bloque 3.1 completado.*

> Modo de producto: **Hobby / 100% Free** — `ENABLE_MONETIZATION = false` hasta aprobación explícita de producto. Sin paywalls, anuncios ni mensajes *"Próximamente"* de pago.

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

## 🔧 Trabajo actual — Etapa A (rama `chore/jps-studio-alignment`)

- **`A.1a` — Completado (commit `58db46c`):** limpieza de 16 artefactos rastreados (raíz), `.gitignore`/`.clineignore` endurecidos, `ENABLE_WISHLIST` + `ENABLE_MONETIZATION = false` añadidos en `featureFlags.js`.
- **`A.1b-1` — Completado (commit `b8f5f13`):** `.clinerules`, `CLAUDE.md` y `README.md` alineados al estándar JPS.
- **`A.1b-2` — Completado (commit `55f3254`):** `docs/AI_AGENT_CONTEXT.md` y `docs/FEATURE_STATUS.md`.
- **`A.1c` — Completado:** `memory-bank/` (6 archivos) — `A.1c-1` (`73b5b97`) y `A.1c-2` (`fdc888f`); limpieza final de notas `A.1c` en este commit de polish (pre-PR).
- **`A.2` — Próximo tras merge:** fix raíz de cierres de sesión en `AuthContext.jsx`.
- **`A.3` — Siguiente:** fix botón *Cancelar* en `EdicionModal.jsx`.
- **`A.4` — Siguiente:** `<EmptyState />` unificado, fix `/map` con solo Wishlist, paridad de ancho/estilo en la barra de filtros de `/trips`, `npm run verify` (lint + paridad de 13 JSON `es`/`en` + grep anti-copy prohibido + imports relativos profundos), 3 botones rápidos en `DevFloatingMenu` y remediación de la deuda ESLint previa (`37` errores / `7` warnings).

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
