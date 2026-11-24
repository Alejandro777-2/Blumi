# Blumi MVP

Demo navegable de Blumi (racha semanal) dentro de la app blu de Diners Club Ecuador. Todo pasa dentro del teléfono: navegación, pagos y controles del presentador. Sin backend: el estado vive en el navegador (localStorage).

## Correr

Requiere Node 20+.

```bash
npm install
npm run dev               # http://localhost:5173
npm test                  # motor, reglas, seed y recompensas (Vitest)
npm run build             # genera dist/
npm run preview           # sirve dist/ en http://localhost:4173
npm run test:e2e          # build + todos los tests de Playwright (usa el Chrome instalado)
npm run test:responsive   # build + 11 viewports x 7 pantallas y comparación visual a 390x844
```

## Cómo se usa

**Navegación**: rutas con hash (`#/racha`, `#/progreso`, `#/nivel`, `#/recompensas`, `#/racha-rota`, `#/semana-completada`). La flecha "<", el botón atrás del navegador y el gesto de atrás vuelven a la pantalla anterior y nunca sacan de la app. Si una ruta no corresponde al estado (por ejemplo `#/racha-rota` con la racha viva) redirige a `#/racha`.

**Pagar**: el botón central **"d"** de la barra inferior abre "Pagar con Diners (simulación)" con 4 comercios aliados. Al elegir uno: "Procesando" 1 s y "Pago aprobado". Si el consumo suma un día, se abre **"¡Sumaste hoy!"**: Blumi animado (el GIF sin fondo) sobre el fondo navy, estallido de chispas y la fila de la semana con el día de hoy encendiéndose; "Ver mi racha" o "Seguir". Si hoy ya había consumo: "Hoy ya sumaste". El tercer día de la semana abre "¡Semana completada!". Un consumo bajo el mínimo solo muestra un banner.

**Elementos de blu**: los atajos, la tarjeta Diners, la campana, el perfil, Billetera y Más muestran "Función de la app blu actual".

### Modo presentador (oculto)

No se ve en la UI normal. Se abre con:

- **Mantener presionado 1,5 s el reloj (9:41)** de la barra de estado. Solo existe con marco (computador o tablet).
- **Triple tap en el logo "blu"**. Es la forma en un teléfono real, donde no hay marco ni reloj falso.
- **`?demo=1`** en la URL.

Acciones: **Avanzar un día**, **Cerrar semana** (salta al lunes siguiente), **Dejar en 2 de 3**, **Llevar a racha rota** y **Resetear a la historia de demo**. La línea de arriba muestra el día simulado y el estado.

Las fechas de la app salen del reloj simulado. Al abrir la app o mover la fecha, el motor cierra las semanas que terminaron: si una no cumplió la meta, la racha se rompe.

**Antes del pitch: Modo presentador → Resetear a la historia de demo.**

## Guion de 60 segundos

Punto de partida: jueves; consumo el lunes y el miércoles (el martes quedó apagado); 5 semanas en racha, x2, nivel Llama, 680 pts.

1. **Home blu** (0–8 s): "Esta es blu, igual que hoy. Lo nuevo es la tarjeta de Blumi". Tócala.
2. **Mi racha** (8–18 s): 5 semanas, x2. La fila L–D muestra lunes y miércoles con consumo y el jueves resaltado. "Solo necesitas 3 días con consumo a la semana; el monto no importa. Al cumplir: +120 pts". Vuelve con "<".
3. **Pagar** (18–30 s): botón **"d"** → **Café $1.75** → "Procesando" → "Pago aprobado" → **¡Semana completada! +120 pts · Racha 6 semanas**.
4. **Un día cuenta una vez** (30–36 s): "Genial", vuelve a la home y paga otra vez → Blumi celebra con "Hoy ya sumaste: cada día cuenta una vez".
5. **Recompensas** (36–44 s): con 800 pts, el Almuerzo gratis (800), que antes estaba "casi", ya se puede canjear. Los premios de racha se desbloquean con semanas, no con monto.
6. **Racha rota** (44–54 s): mantén el reloj (o triple tap en el logo) → **Llevar a racha rota**. Blumi se apaga, pero "Conservas tus 800 puntos": solo se reinician el multiplicador x2 y el nivel Llama. "Blumi es el ñaño que te apoya, no te castiga".
7. **Encender de nuevo** (54–60 s): vuelve a la home con la racha lista para empezar.

## Reglas de negocio

Todas viven en [`src/lib/rules.ts`](src/lib/rules.ts). El motor (`src/lib/streakEngine.ts`), las pantallas y el modo presentador leen de ahí. La historia de demo está en [`src/lib/seed.ts`](src/lib/seed.ts) y también se calcula con esas reglas.

| Regla | Valor |
|---|---|
| Meta semanal | Al menos 3 de los 7 días con un consumo con tarjeta. Varios consumos el mismo día cuentan como un día |
| Consumo mínimo | `MIN_PURCHASE_USD = 1`. Uno menor se registra pero no suma ("Compra registrada, pero no suma a tu racha") |
| Semana | Lunes a domingo, America/Guayaquil |
| Puntos | 60 x multiplicador por semana cumplida, acreditados al llegar el 3.er día. Los días 4 a 7 llenan círculos, pero no suman puntos ni racha |
| Multiplicador | La semana n usa el multiplicador de n: x1 semanas 1–2, x1.5 semanas 3–4, x2 desde la 5. Una racha suma 60, 60, 90, 90, 120, 120… |
| Niveles | Chispa (0 semanas), Llama (2), Fuego (12) |
| Racha rota | Se conserva todo el saldo. Se reinician las semanas, el multiplicador (x1) y el nivel (Chispa) |
| App cerrada al cambiar de semana | Al abrirla, la semana vencida se cierra con los días que tenía: 3+ mantiene la racha, menos la rompe. Si pasaron 2+ semanas, la semana vacía intermedia rompe la racha |
| Recompensas | "Casi" = te falta como mucho una semana de puntos. Los premios de racha piden N semanas seguidas |

Seed: racha anterior de 7 semanas, la mejor (60+60+90+90+120+120+120 = 660), más la racha actual de 5 (60+60+90+90+120 = 420), menos un canje de "Descuento en comercio aliado" (400) = **680 pts**. Al completar la semana 6 (+120) llega a 800 y se desbloquea en vivo el almuerzo destacado.

## Deploy

El build usa rutas relativas (`base: './'`) y navegación con hash, así que funciona en Vercel y en GitHub Pages. Fuentes e imágenes van dentro de `dist/`: no depende de Google Fonts ni de internet una vez cargada.

**Vercel** (detecta Vite solo: build `npm run build`, salida `dist`):

```bash
npx vercel          # primera vez: login y preguntas del proyecto; deja un link de preview
npx vercel --prod   # publica a producción
```

**GitHub Pages**: subir el contenido de `dist/` a la rama `gh-pages` (o usar una GitHub Action de Pages con `dist` como artefacto).

**QR para el pitch**:

```bash
npm run qr -- https://tu-url.vercel.app   # genera qr.png
```

## Estructura

```
src/lib/rules.ts            reglas de negocio (única fuente)
src/lib/seed.ts             historia de demo, derivada de las reglas
src/lib/streakEngine.ts     motor puro + tests
src/lib/routes.ts           rutas y base del historial (atrás nunca sale de la app)
src/lib/dates.ts            semanas y fechas en America/Guayaquil
src/lib/layout.ts           breakpoints, useFitScale
src/store/                  estado (Zustand + persist) y reloj simulado
src/screens/                7 pantallas
src/components/             shell, hoja de pago, celebración y banner de Blumi, modo presentador
src/styles/blumi.css        CSS portado del prototipo + responsive
prototype/                  HTML original e imágenes fuente
tests/                      Playwright: navegación, pago, presentador, consistencia, responsive
docs/                       mapa de migración y reporte responsive
```
