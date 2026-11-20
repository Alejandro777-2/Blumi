# Migration map: `prototype/blumi-prototipo-v1.html` → React

Rule: the blu host (home) is an existing app and stays pixel-identical to the HTML. Only the streak modules change, following the reference screens provided by the team.
CSS is ported verbatim into `src/styles/blumi.css` (same class names), so markup maps 1:1.

## Shell

| HTML | React | Notes |
|---|---|---|
| `:root` tokens, `body`, fonts | `styles/blumi.css`, `index.html` | Verbatim |
| `.phone` | `App` | Fullscreen below 480px |
| `.statusbar` (x3) | `components/shell` `StatusBar` | Rendered by `Screen` |
| `.screen` / `.active` + `go(id)` | `Screen` (motion.section) + HashRouter routes (`lib/routes.ts`) | Push/pop slide with `AnimatePresence`; remount resets scroll like `go()` did; back never leaves the app |
| `.demo-bar` / `.demo-switch` | Removed. `components/PresenterSheet` inside the phone | Hidden presenter mode (clock 1.5 s, triple tap on the logo, `?demo=1`). Purchases come from the "d" button (`components/PaySheet`) |
| `float`, `float-sad`, `pulse` keyframes | Kept as CSS | `MotionConfig reducedMotion="user"` + CSS media query |
| `emberPulse`, `#ember-glow*` | Dropped | Orphans |

## Home (`#screen-home` → `screens/Home`) — identical to HTML

| HTML | React | Change |
|---|---|---|
| `.blu-top`, `.card-diners`, `.atajos`, `.bottomnav` | Same markup in `Home` | Due date from `paymentDueLabel()` (was "19/sep/2025") |
| `.blumi-card` + `.mini-blumi` | `BlumiCard` | Copy and image follow store state (active / week 0 / broken). Click → streak or broken |

## Streak modules

| Screen | Source | React | Data |
|---|---|---|---|
| Mi racha | `#screen-racha` (HTML) | `screens/Streak` | Weeks, 7-day goal row L–D (`components/WeekGoal`, min 3 days), points of the week (60 x multiplier), multiplier from store. Range from `weekRangeLabel()` (was "9–15 jun"). Tap the number → Progress, tap multiplier → Level, CTA → Rewards (was `alert`) |
| Mi progreso | Reference screen (new) | `screens/Progress` | Reuses the orphan `.week/.day` CSS for S1..S6, bars from `history` (60 x multiplier per week) |
| Semana completada | Reference screen (new) | `screens/WeekDone` | `lastBonus`, weeks, multiplier; sparks with Framer Motion |
| Racha rota | `#screen-rota` (HTML) | `screens/StreakBroken` | Grey Blumi (`blumi-triste`), real balance kept + lost multiplier/level from store, animated desaturation. "Encender de nuevo" → reignite + home. "Recuérdame mañana" → toast + `reminderSet` (was `alert`) |
| Recompensas | Reference screen (new) | `screens/Rewards` | Catalog in `lib/rewards.ts`; states (canjeable / casi / bloqueado) from live balance and streak; confirm sheet + code |
| Mi nivel | Reference screen (new) | `screens/Level` | Levels Chispa → Llama → Fuego by weeks (`rules.LEVELS`) |

## State and rules

| Concern | Where |
|---|---|
| Rule constants (goal, points, multipliers, levels) | `lib/rules.ts` |
| Streak rules (purchase, close week, reignite, redeem) | `lib/streakEngine.ts` (pure, tested) |
| Week/date labels in America/Guayaquil | `lib/dates.ts` (tested: Sunday 23:59, month and year change) |
| Demo story (5 weeks, best 7, Thursday at 2 of 3 days, balance derived from the rules: 680) | `lib/seed.ts` |
| Simulated clock, banner, toast, reminder, presenter, persistence | `store/useBlumiStore.ts` (Zustand `persist`; toast, banner and presenter not persisted) |

## Assets

| Source (`prototype/`) | Output (`src/assets/blumi/`) |
|---|---|
| `Blumi1VG.png` | `blumi-happy.webp` |
| `blumi-triste.png` | `blumi-ember-out.webp` |
| `RachaEncendida*.png`, `RachaApagada*.png` (fluffy / 2D) | Not used |
