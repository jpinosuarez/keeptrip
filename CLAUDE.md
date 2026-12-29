# CLAUDE.md — Guía operativa para agentes AI (Keeptrip)

> Fuente de verdad principal: **`.clinerules`**. Memoria persistente del repo: **`memory-bank/`** *(se creará en el Sub-lote A.1c)*. Este archivo es un resumen de alta señal; no duplica `.clinerules`.

## Contexto de producto
- **Keeptrip** es un **Archivo Digital Moderno de Viajes** (PWA) para viajeros: centraliza rutas, fotos, sensaciones y recuerdos en un archivo emocional y hermoso, superando las galerías de fotos planas.
- Usuarios: exploradores de alma, viajeros frecuentes y nómadas digitales (personas Mateo y Valeria).
- Modo actual: **Hobby / 100% Free** — `ENABLE_MONETIZATION = false` hasta aprobación de producto. No integrar pagos, suscripciones, anuncios ni afiliados.

## Personalidad de marca
- Arquetipo: "El Compañero de Viaje Preparado y Entusiasta". Organizado pero casual, culto, curioso y empático.
- Voz y tono: casual, relajado, empático; principio de **Claridad Evocativa** (instrucciones claras envueltas en contexto de viaje), español neutro "tú".

## Glosario y UX Writing (obligatorio)
- ❌ Prohibido en copy visible: **"Bitácora"**, **"Pasaporte"**, **"Sellos"**, "Formulario", "Usuario", "Sistema/Aplicación".
- ✅ Usar: **"Viajes / Historias / Aventuras"**, **"Traveler Hub / Perfil"**, **"Emblemas / Insignias / Logros"**, "Ruta / Destino / Parada", "Explorador/Viajero".
- Los nombres internos de carpetas heredadas (p. ej. `src/assets/sellos/`) NO se renombran en tareas no relacionadas.

## Estética y sistema visual (resumen)
- Sans-serif estricto: **Plus Jakarta Sans** (títulos), **Inter** (cuerpo), **JetBrains Mono** (métricas). Prohibido serif.
- Paleta: Atomic Tangerine `#FF6B35`, Muted Teal `#45B0A8`, Charcoal Blue `#2C3E50`, Slate 50 `#F8FAFC`, Blanco `#FFFFFF`; textos Slate 800/500/600.
- Bento Grid, radios muy redondeados, sombras suaves.
- Reglas: grid de 8px (4px solo micro-ajustes), contenedores fluidos `min(100%, 420px)`, cero scroll horizontal en 360–414px, touch targets ≥ 44×44px, `active:scale-[0.98]`, iconografía `lucide-react` con `strokeWidth={2}`, `CountryEmblem3D` para emblemas de país.

## Guardrails de ejecución (JPS — Web & Data Studio)
- Flujo obligatorio: **Plan → Audit → Act**. Sin editar archivos en Plan Mode.
- Batches atómicos de **3–5 archivos máximo**; **Context Pinning** de rutas explícitas; **Zero-Truncation** (archivos completos, sin `// ... existing code` ni TODOs).
- Resumen ejecutivo breve (3–4 líneas) antes y después de actuar.
- **Git manual:** el agente NUNCA ejecuta `git commit/push/merge/rebase/reset/checkout` ni toca `main`. Solo comandos Git de lectura (salvo un `git rm` autorizado explícitamente).

## Stack y tipado
- React `^19.2.0` + Vite (`rolldown-vite@7.2.5`) + Tailwind CSS v4 (`@import "tailwindcss"` + `@config` a `tailwind.config.js`) + Firebase `^12.8.0` + Zod `^4.3.6` + FSD.
- **JS/JSX + JSDoc + Zod — sin migración a TypeScript.**
- Verificación: `npx eslint <archivos-cambiados>` + `npm run build` (el lint completo tiene deuda preexistente fuera de alcance; se limpia en Etapa A.4).
