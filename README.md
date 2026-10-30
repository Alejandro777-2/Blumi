# Blumi MVP

Demo navegable de Blumi (racha semanal) dentro de la app blu de Diners Club Ecuador. Sin backend: estado en el navegador.

## Correr

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # motor de racha y fechas
npm run build
```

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
