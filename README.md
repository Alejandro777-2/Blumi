# Blumi MVP

Demo navegable de Blumi (racha semanal) dentro de la app blu de Diners Club Ecuador. Sin backend: el estado vive en el navegador (localStorage).

## Correr

Requiere Node 20+.

```bash
npm install
npm run dev               # http://localhost:5173
npm test                  # motor de racha y fechas (Vitest)
npm run build             # genera dist/
npm run preview           # sirve dist/ en http://localhost:4173
npm run test:responsive   # build + 11 viewports x 7 pantallas (Playwright, usa el Chrome instalado)
```

## Panel de demo

| Dónde | Cómo se ve |
|---|---|
| Computador (1024px o más) | Siempre visible a la derecha del teléfono |
| Teléfono o tablet | Oculto. Se activa con `?demo=1` en la URL o con **triple tap en el logo "blu"**. Aparece como bottom sheet que se colapsa tocando "Demo"; "Ocultar panel de demo" lo quita. Se recuerda solo en esa pestaña |

Botones: saltar a cualquiera de las 7 pantallas, **+ Registrar consumo**, **Cerrar semana** y **Resetear**. La línea "Semana 2/3 · x2 · Llama" muestra el estado actual.

Enlaces directos: `?screen=home|streak|progress|weekDone|broken|rewards|level` abre esa pantalla con el estado de la historia (se puede combinar: `?demo=1&screen=streak`).

**Antes del pitch, toca Resetear.** La demo usa la semana real del calendario: si se abre en otra semana, la semana guardada se cierra sola (ver reglas).

## Guion de 60 segundos

1. **Home blu** (0–10 s): "Esta es blu, igual que hoy. Lo nuevo es esta tarjeta: Blumi". Toca la tarjeta.
2. **Racha activa** (10–20 s): 5 semanas, multiplicador x2, 2 de 3 consumos esta semana. "Solo importa la constancia, no el monto".
3. **+ Registrar consumo** (20–30 s): la meta se completa (3 de 3) y Blumi celebra en el mensaje.
4. **Cerrar semana** (30–40 s): "¡Semana completada! +120 pts", racha de 6 semanas.
5. **Racha rota** (40–50 s): en el panel, toca "Racha rota". Blumi se apaga, pero "Conservas tus 240 puntos": solo se reinician el multiplicador y el nivel. "Blumi es el ñaño que te apoya, no te castiga".
6. **Encender de nuevo** (50–60 s): vuelve a la home con la racha lista para empezar. Cierra con Recompensas si sobra tiempo.

## Reglas de negocio

Todas viven en [`src/lib/rules.ts`](src/lib/rules.ts). El motor (`src/lib/streakEngine.ts`), las pantallas y el panel de demo leen de ahí.

| Regla | Valor |
|---|---|
| Meta semanal | 3 consumos con tarjeta (el monto no importa) |
| Semana | Lunes a domingo, America/Guayaquil |
| Puntos | 60 por consumo y 60 de bono por semana cumplida, ambos x multiplicador |
| Multiplicador | x1 semanas 0–2, x1.5 semanas 3–4, x2 desde la 5 |
| Niveles | Chispa (0 semanas), Llama Azul (2), Fuego (12) |
| Racha rota | Se conservan **todos** los puntos. Se reinician las semanas, el multiplicador (x1) y el nivel (Chispa) |
| Consumos de más | El 4.º consumo suma sus puntos, pero la semana cuenta una sola vez (sin semanas ni bonos extra) |
| App cerrada al cambiar de semana | Al abrirla (`syncWeek`), la semana vencida se cierra con los consumos que tenía: 3+ mantiene la racha, menos la rompe. Si pasaron 2+ semanas, la semana vacía intermedia rompe la racha. Los puntos nunca se pierden. Un reloj que retrocede no cambia nada |

## Deploy

El build usa rutas relativas (`base: './'`), así que funciona en Vercel y en GitHub Pages. Fuentes e imágenes van dentro de `dist/`: no depende de Google Fonts ni de internet una vez cargada.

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
src/lib/rules.ts          reglas de negocio (única fuente)
src/lib/streakEngine.ts   motor puro + tests
src/lib/dates.ts          semanas y fechas en America/Guayaquil
src/lib/layout.ts         breakpoints, useFitScale
src/store/                estado (Zustand + persist)
src/screens/              7 pantallas
src/styles/blumi.css      CSS portado del prototipo + responsive
prototype/                HTML original e imágenes fuente
tests/                    Playwright responsive + baseline visual
docs/                     mapa de migración y reporte responsive
```
