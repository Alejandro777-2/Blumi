# Blumi MVP (Atlas x Diners Club Ecuador / blu)
Demo navegable para un pitch a ejecutivos de Diners Club. No es un producto de producción.

## Reglas
- Migrar y componetizar fielmente el prototipo en `prototype/`. NO rediseñar la UI.
- Sin backend. Estado con Zustand + persist (localStorage). Datos mock realistas de Ecuador.
- Mecánica: racha SEMANAL. Meta de 3 consumos con tarjeta por semana. El monto no importa, solo la constancia.
- Semana = lunes a domingo, zona horaria America/Guayaquil.
- UI en español (Ecuador). Código, nombres y commits en inglés.
- Pantalla objetivo: 390x844 (marco de iPhone en desktop, fullscreen en móvil).
- Un commit por fase. Antes de cada commit: `npm run build` y tests deben pasar.
- Plan completo y fases en `PLAN_MVP_BLUMI.md`.

## Stack
Vite + React 18 + TypeScript, Tailwind, Framer Motion, Zustand, Vitest. Sin router ni Next.js.

## Tokens de marca
navy #0E2748, cyan #3DC8FF, cyan claro #7FE5FF, cream #F5F1E8, warm glow #FFE7A8.
Títulos: Space Grotesk Bold. Texto: Inter Regular.

## Mascota
Blumi, llama azul con brasa-corazón. Usar `object-contain`, nunca `cover` (los PNG son anchos, 1376x768, con fondo transparente).
Estilo unificado: 3D peludo en todas las pantallas.
