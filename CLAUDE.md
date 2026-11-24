# Blumi MVP (Atlas x Diners Club Ecuador / blu)
Demo navegable para un pitch a ejecutivos de Diners Club. No es un producto de producción.

## Reglas
- Migrar y componetizar fielmente el prototipo en `prototype/`. NO rediseñar la UI.
- Sin backend. Estado con Zustand + persist (localStorage). Datos mock realistas de Ecuador.
- Mecánica: racha SEMANAL. Meta: al menos 3 de 7 días con consumo con tarjeta (un día cuenta una vez). El monto no importa, solo la constancia.
- Fechas de la UI desde el reloj simulado del store (`simNow`, `useToday`), nunca `Date.now()` directo.
- Semana = lunes a domingo, zona horaria America/Guayaquil.
- UI en español (Ecuador). Código, nombres y commits en inglés.
- Pantalla objetivo: 390x844. Responsive: sin marco ni status bar falsa ≤480px y en horizontal bajo; marco escalado desde 481px. Ver `docs/RESPONSIVE_REPORT.md` y `npm run test:responsive`.
- Todo ocurre dentro del teléfono: no hay controles fuera de él. Los controles de demo son el modo presentador oculto (reloj 1,5 s con marco, triple tap en el logo, `?demo=1`).
- Un commit por fase. Antes de cada commit: `npm run build` y tests deben pasar.
- Plan completo y fases en `PLAN_MVP_BLUMI.md`.
- Reglas de negocio (meta, consumo mínimo, puntos, multiplicadores, niveles): solo en `src/lib/rules.ts`. Una semana vale 60 x multiplicador y se acredita al llegar el 3.er día. Romper la racha conserva el saldo; reinicia semanas, multiplicador y nivel.
- Ninguna pantalla muestra cifras escritas a mano: todo sale del store, de `rules.ts` y de la historia de `src/lib/seed.ts`. `tests/consistency.spec.ts` lo verifica.

- La app blu (home, header, tarjeta Diners, atajos, barra inferior) es una app que ya existe: se replica idéntica al HTML. Solo cambian los módulos de racha.

## Stack
Vite + React 18 + TypeScript, React Router (HashRouter), Framer Motion, Zustand, Vitest, Playwright. Sin Next.js.
Estilos: CSS plano en `src/styles/blumi.css`, portado tal cual del prototipo (sin Tailwind) para que la home sea idéntica. Las pantallas nuevas siguen las mismas convenciones de clases.

## Tokens de marca
Variables CSS en `:root`: navy #0E2748, cyan #3DC8FF, cyan claro #7FE5FF, cream #F5F1E8, warm glow #FFE7A8.
Títulos: Space Grotesk Bold. Texto: Inter Regular.

## Mascota
Blumi, llama azul con brasa-corazón. Usar `object-fit: contain`, nunca `cover`.
Estilo: 3D liso. `blumi-happy.webp` (de `prototype/Blumi1VG.png`) y `blumi-ember-out.webp` (de `prototype/blumi-triste.png`, gris). Regenerar con `npm run assets`.
Animado: `blumi-celebra.webp` (WebP animado con transparencia, de `prototype/blumi-celebra.gif` con el fondo gris quitado). Regenerar con `npm run assets:gif`. Se usa en la celebración después de un consumo; con reduced motion se muestra `blumi-happy.webp`.

## Pantallas
Rutas (`src/lib/routes.ts`): `/` home (blu) · `/racha` · `/progreso` · `/nivel` · `/recompensas` · `/racha-rota` · `/semana-completada`. Atrás ("<", navegador, gesto) vuelve a la pantalla anterior y nunca sale de la app. El botón "d" abre el pago simulado.
