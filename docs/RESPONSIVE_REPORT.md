# Responsive report

Generado por `npm run test:responsive` (Playwright + Chrome, reduced motion). 99 combinaciones.

Checks por celda: sin scroll horizontal · bottom nav (home) y teléfono dentro del viewport · sin marco ni status bar ni reloj en teléfono real (con marco, el reloj existe) y nada fuera del teléfono · último elemento interactivo alcanzable con scroll interno y sin tapar · en Mi racha, la fila de 7 días sin overflow, con las letras L M M J V S D visibles (≥ 11px) y círculos ≥ 30px · screenshot en `tests/visual/out/`. A 390x844 además se compara contra `tests/visual/baseline/` con pixelmatch (límite 0.5%).

| Viewport | home | streak | progress | weekDone | broken | rewards | level | howItWorks | celebration |
|---|---|---|---|---|---|---|---|---|---|
| 320x568 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 360x640 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 375x667 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 390x844 | OK (Δ 0.143%) | OK (Δ 0.000%) | OK (Δ 0.000%) | OK (Δ 0.219%) | OK (Δ 0.000%) | OK (Δ 0.000%) | OK (Δ 0.000%) | OK (Δ 0.000%) | OK (Δ 0.000%) |
| 412x915 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 430x932 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 768x1024 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 1024x768 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 1366x768 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 1920x1080 | OK | OK | OK | OK | OK | OK | OK | OK | OK |
| 844x390 | OK | OK | OK | OK | OK | OK | OK | OK | OK |

## Fallas

Ninguna.

## Capturas clave

**320x568 · home**

![320x568 home](responsive/320x568-home.png)

**390x844 · streak**

![390x844 streak](responsive/390x844-streak.png)

**1366x768 · home**

![1366x768 home](responsive/1366x768-home.png)

## Notas y pendientes

<!-- notes:start -->
**Estrategia**

| Ancho / caso | Layout |
|---|---|
| ≤ 480px | Sin marco ni status bar falsa. App a 100% x 100dvh (fallback 100vh). Header fijo, cuerpo con scroll interno, bottom nav anclada; safe areas con `env()`. |
| 481px o más | Marco centrado, escalado con `useFitScale` (máx. 1). Nada fuera del teléfono: el modo presentador vive dentro (reloj 1,5 s, triple tap en el logo, `?demo=1`). |
| Horizontal < 500px de alto | Sin marco, 390px de ancho centrado, 100dvh, scroll interno. |

**Decisiones que cambian algo a 390px**

- La status bar falsa (9:41) ya no aparece en teléfonos reales, pero se conserva su espacio: `padding-top: max(44px, env(safe-area-inset-top))`. Por eso la diferencia contra el baseline es de 0.14–0.21%: son solo los píxeles del texto "9:41" y los indicadores.
- El botón "atrás" pasa a ser un target de 44x44 con el mismo círculo visual de 38px (margen negativo). "Canjear" amplía su área táctil con un pseudo-elemento. No cambian visualmente.

**Bug del prototipo resuelto**

- La bottom nav era `position:absolute` dentro del contenedor que scrollea, así que flotaba sobre el contenido en pantallas cortas. Ahora es el footer de una columna flex (header / cuerpo con scroll / nav) y nunca tapa contenido (check c en todas las celdas).

**Sin resolver / a revisar**

- La bottom nav solo existe en la home de blu (como en el prototipo). En las otras 6 pantallas el check b) verifica que el teléfono completo quede dentro del viewport; agregar una nav ahí cambiaría el diseño a 390.
- Solo se probó con Chrome emulado. Falta probar en un iPhone real (barra dinámica de Safari, notch con `viewport-fit=cover`) y en Android.
- A 1366x768 el marco se escala a 0.87: se lee, pero el texto queda más pequeño que en un teléfono.
- Las chispas de "Semana completada" usan posiciones fijas; a 320px alguna cae cerca del título. Son decorativas.
- Para regenerar el baseline (si cambia el diseño a propósito): copiar `tests/visual/out/390x844-<pantalla>.png` a `tests/visual/baseline/<pantalla>.png`.
<!-- notes:end -->
