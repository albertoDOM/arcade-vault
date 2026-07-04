# SPEC 02 — Pantalla de Inicio (/juego)

**Estado:** Aprobado
**Depende de:** 01-mvp-visual
**Fecha:** 2026-07-04
**Objetivo:** Implementar la pantalla de Inicio en `/juego` portando el template `home.jsx`
a Next.js y añadir el enlace "Inicio" al componente `Nav`.

---

## Alcance

**Dentro:**

- Nueva página `app/juego/page.tsx` con todas las secciones del template `home.jsx`:
  Hero, "¿Por qué Arcade Vault?", mini-rail de juegos (6 primeros de `GAMES`),
  bloque de estadísticas, actividad en vivo (top scores + top jugadores), precios y CTA final.
- Animaciones de reveal por scroll (`IntersectionObserver`) y siluetas flotantes (`FloatingSilhouettes`).
- Datos de actividad y leaderboard: mock estático (sin conexión a `localStorage`).
- Actualización de `components/Nav.tsx`: añadir enlace "Inicio" apuntando a `/juego`.
- El mini-rail de juegos navega a `/juego/[id]` al hacer clic.
- Los CTAs "EXPLORAR JUEGOS" y "VER TODOS LOS JUEGOS" navegan a `/` (Library).
- Los CTAs "CREAR CUENTA" y "EMPEZAR GRATIS" navegan a `/auth`.
- El botón "VER SALÓN" navega a `/salon`.

**Fuera de alcance:**

- La Library (`app/page.tsx`) no se toca.
- Actividad en vivo conectada a `av_scores` de `localStorage` (queda para spec futuro).
- Página `/juego/[id]` no se modifica.
- Ninguna otra ruta ni componente fuera de `Nav.tsx` y la nueva `app/juego/page.tsx`.

---

## Plan de implementación

1. Crear `app/juego/page.tsx` con el componente `HomePage` (Client Component).
   Portar `FloatingSilhouettes`, `MiniCard`, `FeatureIcon` y el hook `useReveal`
   del template como componentes internos del archivo.
   Verificación: `/juego` devuelve 200 y renderiza el hero.

2. Implementar las 7 secciones en orden: Hero → ¿Por qué AV? → mini-rail →
   Stats → Actividad en vivo → Precios → CTA final.
   Datos de actividad y top jugadores: arrays estáticos inline.
   Verificación: la página completa se ve sin errores de consola.

3. Añadir el enlace "Inicio" → `/juego` en `components/Nav.tsx`, en la posición
   correcta respecto a los demás enlaces existentes.
   Verificación: el enlace aparece en la barra de navegación y se resalta
   como activo cuando la ruta actual es `/juego`.

4. Verificación final con Playwright: navegar a `/juego`, confirmar que todas
   las secciones renderizan y que los CTAs redirigen a las rutas correctas.

---

## Criterios de aceptación

- [ ] GET `/juego` devuelve HTTP 200 (sin 404).
- [ ] La sección Hero renderiza el título, el eyebrow "▸ INSERTA UNA MONEDA" y las siluetas flotantes.
- [ ] El botón "EXPLORAR JUEGOS" navega a `/`.
- [ ] El botón "CREAR CUENTA" navega a `/auth`.
- [ ] La sección "¿Por qué Arcade Vault?" muestra las 4 feature cards con sus iconos pixel.
- [ ] El mini-rail muestra exactamente 6 tarjetas de juego.
- [ ] Hacer clic en una tarjeta del mini-rail navega a `/juego/[id]` correcto.
- [ ] El botón "VER TODOS LOS JUEGOS" navega a `/`.
- [ ] El bloque de estadísticas muestra los 3 stat blocks (12+, MILES, GLOBAL).
- [ ] La sección "Actividad en vivo" muestra el ticker de últimas puntuaciones y el top 5 jugadores.
- [ ] El botón "VER SALÓN" navega a `/salon`.
- [ ] La sección de precios muestra la price card y las 3 FAQs.
- [ ] El botón "EMPEZAR GRATIS" navega a `/auth`.
- [ ] La sección CTA final renderiza el botón "INSERTAR MONEDA" y navega a `/`.
- [ ] Las animaciones de reveal se activan al hacer scroll (clases `reveal` + `in`).
- [ ] El Nav muestra el enlace "Inicio" apuntando a `/juego`.
- [ ] El enlace "Inicio" del Nav aparece resaltado como activo cuando la ruta es `/juego`.
- [ ] No hay errores en consola al cargar `/juego`.

---

## Decisiones

- **Sí:** `app/juego/page.tsx` como Client Component (`"use client"`). Razón: el hook
  `useReveal` usa `IntersectionObserver` y las navegaciones usan `useRouter` — ambos
  requieren acceso al DOM/cliente.

- **Sí:** `FloatingSilhouettes`, `MiniCard`, `FeatureIcon` y `useReveal` definidos
  como componentes/hooks internos en el mismo archivo. Razón: son exclusivos de esta
  página; extraerlos a `components/` sería abstracción prematura.

- **Sí:** Datos de actividad y leaderboard mock como arrays estáticos inline.
  Razón: spec 01 ya establece que los leaderboards usan datos mock; la conexión a
  `localStorage` va en un spec futuro.

- **No:** Mover la Library de `/` a `/biblioteca`. Razón: el usuario confirmó
  explícitamente que la Library permanece en `/`.

- **No:** Extraer secciones en componentes separados. Razón: la página es
  autocontenida y el template está estructurado como un único componente — dividirla
  sin necesidad funcional añadiría complejidad sin valor.

---

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El enlace "Inicio" del Nav se resalta como activo en `/juego/[id]` o `/juego/[id]/jugar` porque su ruta empieza por `/juego`. | Usar comparación exacta (`pathname === "/juego"`) en lugar de `startsWith` para el estado activo del enlace Inicio. |
| El template usa clases CSS custom (`home-hero`, `home-silos`, `mini-card`…) inexistentes en Tailwind. La traducción a utilidades Tailwind 4 es la parte más lenta de la implementación. | Implementar estilos inline con `style={}` o clases Tailwind equivalentes sección por sección, verificando visualmente con Playwright al final. |
| `IntersectionObserver` no existe en SSR. | Ya mitigado: `useReveal` se ejecuta dentro de `useEffect`, que solo corre en cliente. |
