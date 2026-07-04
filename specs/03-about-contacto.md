# SPEC 03 — About Page y envío de correo

**Estado:** Implementado
**Depende de:** 02-home-inicio
**Fecha:** 2026-07-04
**Objetivo:** Implementar la página `/about` portando el template `about.jsx` a Next.js
y conectar el formulario de contacto a Resend para envío real de correo.

---

## Alcance

**Dentro:**

- Nueva página `app/about/page.tsx` portando todas las secciones del template `about.jsx`:
  hero "Acerca de", divider animado y sección de contacto con formulario.
- Server Action `app/about/actions.ts` que recibe `{ name, email, msg }`,
  llama a la API de Resend para enviar el correo a `alberto.pm9@gmail.com` con
  `reply-to` del email del usuario, y devuelve `{ ok: true }` o `{ ok: false, error: string }`.
- Animaciones de reveal por scroll (`IntersectionObserver`) idénticas a las del template.
- Comportamiento del formulario: terminal de éxito animada si el envío es correcto;
  mensaje de error inline si falla; animación shake si se envía con campos vacíos.
- Actualización de `components/Nav.tsx`: añadir enlace "Acerca de" apuntando a `/about`
  en la última posición de la barra de navegación.

**Fuera de alcance:**

- Verificación de dominio propio en Resend (se usa `onboarding@resend.dev` como remitente).
- Rate limiting o protección anti-spam en el formulario.
- Guardado de mensajes en base de datos o `localStorage`.
- Ninguna otra ruta ni componente fuera de `Nav.tsx`, `app/about/page.tsx` y
  `app/about/actions.ts`.

---

## Plan de implementación

1. Instalar el SDK de Resend: `npm install resend`.
   Verificación: el paquete aparece en `package.json` sin errores de instalación.

2. Crear `app/about/actions.ts` como Server Action que recibe `{ name, email, msg }`,
   llama a `resend.emails.send(...)` con `from: "onboarding@resend.dev"`,
   `to: "alberto.pm9@gmail.com"` y `reply_to: email`, y devuelve
   `{ ok: true }` o `{ ok: false, error: string }`.
   Verificación: la función compila en TypeScript strict sin errores.

3. Crear `app/about/page.tsx` como Client Component portando el template `about.jsx`:
   hero con los 3 highlight cards, divider animado con 24 píxeles y sección de contacto.
   Implementar `HighlightIcon`, `useReveal` y el estado del formulario como elementos
   internos del archivo.
   Verificación: GET `/about` devuelve HTTP 200 y renderiza el hero.

4. Conectar el formulario al Server Action: en el `onSubmit`, llamar a la action,
   mostrar la terminal de éxito si `ok: true`, o mostrar un mensaje de error inline
   debajo del botón si `ok: false`.
   Verificación: el formulario envía un correo real a `alberto.pm9@gmail.com`.

5. Añadir el enlace "Acerca de" → `/about` en la última posición de `components/Nav.tsx`.
   Verificación: el enlace aparece en la barra y se resalta como activo cuando la
   ruta actual es exactamente `/about`.

---

## Criterios de aceptación

- [ ] GET `/about` devuelve HTTP 200 (sin 404).
- [ ] La sección hero renderiza el título "ACERCA DE ARCADE VAULT" y los 3 highlight cards.
- [ ] El divider animado con 24 píxeles aparece entre las dos secciones.
- [ ] La sección de contacto renderiza el formulario con los campos Nombre, Correo y Mensaje.
- [ ] Enviar el formulario con algún campo vacío activa la animación shake y no envía.
- [ ] Enviar el formulario con todos los campos rellenos llama al Server Action.
- [ ] Si el envío es exitoso, se muestra la terminal animada con el nombre del usuario en mayúsculas.
- [ ] El botón "ENVIAR OTRO MENSAJE" reinicia el formulario y vuelve a mostrar los campos.
- [ ] Si el envío falla, se muestra un mensaje de error inline debajo del botón.
- [ ] El correo llega a `alberto.pm9@gmail.com` con `reply-to` del email introducido.
- [ ] Las animaciones de reveal se activan al hacer scroll (clases `reveal` + `in`).
- [ ] El Nav muestra el enlace "Acerca de" en la última posición.
- [ ] El enlace "Acerca de" aparece resaltado como activo cuando la ruta es `/about`.
- [ ] No hay errores en consola al cargar `/about`.
- [ ] Verificación con Playwright: navegar a `/about`, rellenar el formulario con datos
      de prueba (`Tester`, `test@test.com`, `Mensaje de prueba desde Playwright`) y
      confirmar que la terminal de éxito se muestra tras el envío.

---

## Decisiones

- **Sí:** `app/about/page.tsx` como Client Component (`"use client"`). Razón: el hook
  `useReveal` usa `IntersectionObserver` y el estado del formulario requiere acceso al DOM.

- **Sí:** `HighlightIcon`, `useReveal` y el estado del formulario definidos como
  elementos internos del archivo. Razón: son exclusivos de esta página; extraerlos
  a `components/` sería abstracción prematura.

- **Sí:** Server Action en `app/about/actions.ts` para el envío de correo. Razón:
  mantiene la API key de Resend en el servidor sin exponerla al cliente.

- **Sí:** `onboarding@resend.dev` como remitente con `reply-to` del usuario. Razón:
  Resend no permite enviar desde dominios no verificados en el plan gratuito.

- **No:** Rate limiting o protección anti-spam. Razón: fuera del alcance del MVP;
  puede añadirse en un spec futuro si se detecta abuso.

- **No:** Persistencia de mensajes en base de datos o `localStorage`. Razón: el
  correo electrónico es el único canal de persistencia requerido.

---

## Riesgos

| Riesgo | Mitigación |
|---|---|
| `RESEND_API_KEY` no definida en `.env.local` — el Server Action lanza un error no controlado. | Validar la presencia de la variable al inicio de la action y devolver `{ ok: false, error: "Configuración de correo no disponible" }` en lugar de lanzar una excepción. |
| `onboarding@resend.dev` tiene límite de 100 correos/día en el plan gratuito de Resend. | Suficiente para desarrollo y demo; documentar el límite en el spec para que sea visible si se escala. |
| `IntersectionObserver` no existe en SSR. | Mitigado igual que en `02-home-inicio`: `useReveal` se ejecuta dentro de `useEffect`, que solo corre en cliente. |
| El Server Action requiere `"use server"` en la primera línea del archivo — omitirlo lo convierte en código de cliente. | Verificar en el paso 2 del plan que el archivo empieza con la directiva antes de compilar. |
