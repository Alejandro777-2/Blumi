# Plan: migrar el prototipo HTML de Blumi a MVP en React

Para ejecutar con Claude Code. Pitch a ejecutivos de Diners Club Ecuador (Atlas x Diners Club / blu). El MVP es una demo navegable y creíble, no un producto de producción.

## 0. Contexto del prototipo actual (fuente de verdad)

Archivo único `blumi-prototipo-v1 (1).html` (~545 líneas, HTML + CSS + JS). Marco de iPhone 390x844. Navegación con una función `go(id)` que activa clases, más un conmutador de demo bajo el teléfono.

Pantallas:
1. `#screen-home`: réplica de la home de blu (tarjeta Diners Club Miles, atajos, barra inferior) + tarjeta nueva de Blumi ("Tu racha sigue encendida · 5 semanas"). Al tocarla va a la pantalla 2.
2. `#screen-racha`: Blumi flotando con halo, "5 semanas en racha", meta semanal (2 de 3 consumos), métricas (240 pts, multiplicador x2), mensaje de Blumi, botón "Ver mis recompensas" (hoy solo `alert`).
3. `#screen-rota`: Blumi triste, pantalla desaturada, "Se apagó tu brasa", "240 puntos perdidos", botones "Encender de nuevo" y "Recuérdame mañana".

Assets (todos PNG con fondo transparente, 1376x768):
- `Blumi1VG.png` (3D liso, contento): usado en home y racha activa
- `RachaApagada3D.png` (3D peludo, triste, corazón gris): usado en racha rota
- `RachaEncendida3D.png` (3D peludo, feliz): NO usado todavía
- `RachaEncendida.png` / `RachaApagada.png` (2D cartoon): NO usados

Tokens: navy `#0E2748`, cyan `#3DC8FF`, cyan claro `#7FE5FF`, cream `#F5F1E8`, warm glow `#FFE7A8`. Space Grotesk (títulos), Inter (texto).

## 1. Principios (pegar en CLAUDE.md)

- Objetivo: demo convincente de la sección Blumi dentro de la app blu, vista a 390x844.
- Migrar y componetizar fielmente el prototipo. NO rediseñar la UI existente.
- Sin backend. Estado en Zustand + localStorage. Datos mock realistas de Ecuador.
- Mecánica: racha SEMANAL. Meta de 3 consumos con tarjeta por semana. El monto no importa, solo la constancia.
- UI en español (Ecuador). Código y commits en inglés.
- Prioridad: que funcione el momento clave (consumo -> meta cumplida -> racha sube; semana fallida -> brasa se apaga -> reencender).

## 2. Stack

- Vite + React 18 + TypeScript
- Tailwind CSS (tokens en tailwind.config)
- Framer Motion (halo, flotación de Blumi, transiciones, brasa)
- Zustand con `persist`
- Sin router: 3-5 pantallas se resuelven con un `screen` en el store y `AnimatePresence`
- Vitest para el motor de racha
- Deploy en Vercel o Netlify (link/QR para el pitch)

Por qué no Next.js: no hay SSR, SEO ni API. Es complejidad sin retorno.

## 3. Correcciones al prototipo que se hacen DURANTE la migración

| Problema detectado | Decisión |
|---|---|
| Rutas absolutas `D:\AlejandroIbujes\...` | Assets en `src/assets/blumi/`, importados como módulos |
| Estilos de mascota incoherentes (liso vs peludo) | Unificar en 3D peludo: `RachaEncendida3D` en racha activa, `RachaApagada3D` en rota. Para home, decidir con el equipo (ver sección 8) |
| `object-fit: cover` recorta PNG anchos 1376x768 | `object-contain` + recortar el padding transparente de los PNG (trim) y exportar WebP |
| Sin doctype/html/head/body | Resuelto por Vite |
| CSS duplicado y huérfano (`.blumi`, `.mini-blumi`, `.week`, `.day`, `.demo-label`, `#ember-glow*`) | No se migra; se reescribe con Tailwind |
| Fechas incoherentes (saldo "19/sep/2025", semana "9-15 jun") | Fechas dinámicas desde `dates.ts` en zona America/Guayaquil |
| "Ver mis recompensas" = `alert` | Pantalla real de recompensas (mock) |
| "Recuérdame mañana" sin función | Toast de confirmación + estado `reminderSet` |

## 4. Fases

### Fase 1: Setup y mapa de componentes (30 min)
- Inicializar Vite + TS + Tailwind, tokens, fuentes Space Grotesk e Inter.
- Mover el HTML original a `prototype/` como referencia visual (no se borra).
- Procesar PNG: trim de transparencia, optimizar, nombrar por estado.
- Escribir `docs/MIGRATION_MAP.md`: correspondencia pantalla/clase del HTML -> componente React. No hace falta auditoría larga: el inventario ya está en la sección 0.

### Fase 2: Shell y componentes base (1 h)
- `PhoneFrame` (marco 390x844 en desktop, fullscreen en móvil real)
- `BluHeader`, `BottomNav` (Inicio / billetera / apps / botón Diners)
- `Card`, `Button`, `Chip`, `ProgressBar`, `Toast`
- `BlumiMascot` con prop `mood`: `happy | worried | ember-out` (+ `celebrating` para hitos). Halo y flotación con Framer Motion.

### Fase 3: Pantallas (1.5 h)
1. **Home blu + tarjeta Blumi** (leer estado de racha del store)
2. **Racha activa**: semanas en racha, meta semanal con 3 casillas (consumos), puntos, multiplicador, mensaje de Blumi
3. **Racha rota**: desaturación animada, puntos perdidos, "Encender de nuevo" (reinicia en semana 1) y "Recuérdame mañana"
4. **Recompensas** (nueva, mínima): catálogo mock con alianzas (cafeterías, almuerzos universitarios) y canje simulado que descuenta puntos
5. **Registrar consumo** (nueva, simulada): elegir comercio -> suma 1 a la meta semanal. Es lo que hace que el demo se sienta vivo.

### Fase 4: Motor de racha (1 h)
`src/lib/streakEngine.ts`, puro y testeable:
- Semana = lunes a domingo (America/Guayaquil)
- Semana cumplida con >=3 consumos distintos -> racha +1
- Multiplicador por tramos de semanas (definir tabla; hoy x2 a las 5 semanas)
- Puntos acumulan por semana cumplida x multiplicador
- Semana cerrada sin llegar a 3 -> racha 0, puntos de la racha se pierden, estado `broken`
- Funciones: `registerPurchase`, `closeWeek`, `reignite`, `selectStatus`
- Tests Vitest: cambio de semana, cambio de mes/año, domingo 23:59, semana con 2/3, reencendido

### Fase 5: Modo demo para el pitch (45 min)
Reemplaza el conmutador actual, pero más potente (panel colapsable bajo el teléfono):
- Saltar a estado: activa / a un consumo de cumplir / rota
- Botones: "Registrar consumo", "Cerrar semana", "Resetear"
- Seed narrativo: universitaria con 5 semanas, 2/3 esta semana, 240 pts
- Así muestras los 3 momentos clave en 60 segundos sin esperar semanas reales.

### Fase 6: Animación y pulido (1 h)
- Brasa-corazón: brillo cyan al cumplir meta; se apaga al romper (transición de color + desaturación de pantalla)
- Partículas/confeti cyan al subir de semana o de multiplicador
- Transiciones entre pantallas, `prefers-reduced-motion`
- Contraste cyan sobre navy, targets táctiles 44px

### Fase 7: Entrega (30 min)
- Probar a 390px, 360px y desktop con marco
- Build + deploy, link y QR
- README con instalación y guía del modo demo

## 5. Estructura sugerida

```
src/
  components/ (ui/, mascot/, layout/)
  screens/ (Home, Streak, StreakBroken, Rewards, LogPurchase)
  store/ (useBlumiStore.ts)
  lib/ (streakEngine.ts, mockData.ts, dates.ts)
  assets/blumi/
prototype/ (HTML original, referencia)
docs/ (MIGRATION_MAP.md)
```

## 6. Fuera de alcance

Autenticación, backend, integración real con Diners/blu, push reales, pagos reales, panel admin, retos mensuales. Se mencionan en el pitch como siguiente fase.

## 7. Orden de corte si falta tiempo

1. Home + racha activa + racha rota + motor + modo demo (núcleo)
2. Registrar consumo
3. Recompensas
4. Animaciones avanzadas

## 8. Decisiones que necesitas tomar tú/el equipo (bloquean calidad, no código)

1. **Estilo de mascota:** 3D peludo vs 3D liso. Mi recomendación: peludo en todo. Encaja con "plush-like" del brief y ya tienes feliz y triste en ese estilo. Si la home usa el liso, Blumi parece dos personajes distintos y un ejecutivo lo nota.
2. **Tabla de multiplicadores y puntos:** hoy solo existe "x2 a 5 semanas". Sin una regla clara, el motor inventa números. Defínela aunque sea simple (ej. x1 semanas 1-2, x1.5 semanas 3-4, x2 desde la 5).
3. **Racha rota vs. "congelar":** perder 240 puntos de golpe es duro. Es aversión a la pérdida (parte de la tesis), pero si Blumi es "el ñaño que te apoya", considera una gracia o "escudo". Es decisión de producto; el MVP puede funcionar sin ella.

## 9. Prompt inicial para Claude Code

> Lee CLAUDE.md y PLAN_MVP_BLUMI.md. El prototipo HTML está en `./prototype/` y las imágenes en `./prototype/` también. Ejecuta la Fase 1: inicializa Vite + React + TS + Tailwind con los tokens de marca, optimiza los PNG (trim de transparencia, WebP) en `src/assets/blumi/`, y escribe `docs/MIGRATION_MAP.md` mapeando cada pantalla/clase del HTML a componentes React. Pásame el mapa para aprobación antes de la Fase 2. Después trabaja fase por fase, un commit por fase, corriendo build y tests antes de cada commit. No rediseñes la UI: replica el prototipo y aplica solo las correcciones de la sección 3.
