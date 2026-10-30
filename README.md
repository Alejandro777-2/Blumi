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

Botones: saltar a cualquiera de las 7 pantallas, **+ Registrar consumo** (en el día simulado; un día cuenta una sola vez), **Avanzar un día** (reloj simulado), **Cerrar semana** (salta al lunes siguiente y cierra la semana) y **Resetear**. La línea "Hoy jue 29 oct · 2 días (mín. 3) · x2 · Llama" muestra el día simulado y el estado.

Las fechas de la app (fila de 7 días, rango de la semana, fecha de pago) salen del reloj simulado, no del reloj real. Al resetear, el reloj queda en el jueves de la semana real actual.

Enlaces directos: `?screen=home|streak|progress|weekDone|broken|rewards|level` abre esa pantalla con el estado de la historia (se puede combinar: `?demo=1&screen=streak`).

**Antes del pitch, toca Resetear.** La demo usa la semana real del calendario: si se abre en otra semana, la semana guardada se cierra sola (ver reglas).

## Guion de 60 segundos

Punto de partida (después de **Resetear**): jueves, con consumo el lunes y el miércoles; el martes quedó apagado.

1. **Home blu** (0–10 s): "Esta es blu, igual que hoy. Lo nuevo es esta tarjeta: Blumi". Toca la tarjeta.
2. **Racha activa** (10–20 s): 5 semanas, x2. La fila L–D muestra lunes y miércoles con consumo y el jueves resaltado. "Solo necesitas 3 días con consumo a la semana, el monto no importa".
3. **+ Registrar consumo** (20–28 s): el jueves se enciende y aparece "Meta cumplida. Llevas 3 días". Vuelve a tocarlo: "Hoy ya sumaste tu consumo", un día cuenta una vez.
4. **Avanzar un día** (28–33 s): pasa a viernes; la racha ya está asegurada aunque no haya más consumos.
5. **Cerrar semana** (33–42 s): "¡Semana completada! +120 pts", racha de 6 semanas. Los días extra no dan más puntos: la constancia sí.
6. **Racha rota** (42–52 s): en el panel, toca "Racha rota". Blumi se apaga, pero "Conservas tus 240 puntos": solo se reinician el multiplicador y el nivel. "Blumi es el ñaño que te apoya, no te castiga".
7. **Encender de nuevo** (52–60 s): vuelve a la home con la racha lista para empezar. Cierra con Recompensas si sobra tiempo.

## Reglas de negocio

Todas viven en [`src/lib/rules.ts`](src/lib/rules.ts). El motor (`src/lib/streakEngine.ts`), las pantallas y el panel de demo leen de ahí.

| Regla | Valor |
|---|---|
| Meta semanal | Al menos 3 de los 7 días de la semana con un consumo con tarjeta (el monto no importa). Varios consumos el mismo día cuentan como un día |
| Semana | Lunes a domingo, America/Guayaquil |
| Puntos | 60 por día con consumo hasta 3 días, más 60 de bono por semana cumplida, ambos x multiplicador. Con 3 o con 7 días se gana lo mismo |
| Multiplicador | x1 semanas 0–2, x1.5 semanas 3–4, x2 desde la 5 |
| Niveles | Chispa (0 semanas), Llama Azul (2), Fuego (12) |
| Racha rota | Se conservan **todos** los puntos. Se reinician las semanas, el multiplicador (x1) y el nivel (Chispa) |
| Días de más | Del 4.º al 7.º día no suman puntos ni semanas extra |
| App cerrada al cambiar de semana | Al abrirla (`syncWeek`), la semana vencida se cierra con los días que tenía: 3+ mantiene la racha, menos la rompe. Si pasaron 2+ semanas, la semana vacía intermedia rompe la racha. Los puntos nunca se pierden. Un reloj que retrocede no cambia nada |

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
