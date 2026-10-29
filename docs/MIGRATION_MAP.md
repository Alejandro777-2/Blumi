# Migration map: `prototype/blumi-prototipo-v1.html` → React

Source of truth: `prototype/blumi-prototipo-v1.html`. Line refs point to that file.
Legend: **New** = not in the prototype (comes from the plan). **Drop** = not migrated.

## 1. Global / shell

| HTML (class / id) | Lines | React component | Notes |
|---|---|---|---|
| `:root` tokens (`--navy`, `--cyan`, `--cyan-lt`, `--cream`, `--warm`, `--navy-2`, `--ink-soft`) | 9-22 | `tailwind.config.js` → `navy`, `navy.deep`, `cyan`, `cyan.light`, `cream`, `warm`, `ink.soft` | Done in phase 1 |
| Fonts `@import` | 7 | `index.html` `<link>` + `font-display` / `font-body` | Done in phase 1 |
| `body` radial background | 43-56 | `src/index.css` | Done in phase 1 |
| `.phone` | 59-71, 372 | `layout/PhoneFrame` | 390x844 framed on desktop, fullscreen below `sm` |
| `.statusbar` (+ `.dots`) | 72-81 | `layout/StatusBar` prop `tone: 'dark' \| 'light'` | Repeated 3x in HTML; one component |
| `.screen` / `.screen.active` | 84-92 | `App` renders `screens[store.screen]` inside `AnimatePresence` | Replaces `display:none` toggling |
| `go(id)` | 539-543 | `useBlumiStore().goTo(screen)` | Also resets scroll to top (as `go` did) |
| `.demo-bar` / `.demo-switch` / `button[data-s]` | 350-358, 529-535 | `demo/DemoPanel` (phase 5) | Extended: state jumps + "Registrar consumo", "Cerrar semana", "Resetear" |
| `@keyframes float`, `float-sad`, `pulse` | 361-363 | Framer Motion variants in `mascot/BlumiMascot` | |
| `@keyframes emberPulse`, `#ember-glow*` | 364, 367 | **Drop** (orphan: no element uses them) | Ember glow is rebuilt in phase 6 |
| `prefers-reduced-motion` | 366-368 | `useReducedMotion()` from Framer Motion | |

## 2. Screen 1 · `#screen-home` → `screens/Home`

| HTML | Lines | React component | Notes |
|---|---|---|---|
| `.blu-top`, `.blu-logo`, `.blu-top-icons` | 100-106, 378-384 | `layout/BluHeader` | Bell + profile icons |
| `.section-label` | 110-114 | `ui/SectionLabel` | Reused 3x |
| `.card-diners` (`.chip`, `.cd-name`, `.cd-mask`, `.cd-amount`, `.cd-foot`) | 116-132, 388-398 | `home/DinersCard` | Due date comes from `lib/dates.ts` (fixes "19/sep/2025") |
| `.atajos` / `.atajo` (`.ic`) | 135-143, 401-418 | `home/Shortcuts` + `home/ShortcutItem` | 4 items from a static array; non-interactive (as in the prototype) |
| `.blumi-card` (`.eyebrow`, `h3`, `p`, `.streak-pill`, `.go`) | 146-185, 422-434 | `home/BlumiCard` | Reads `weeks` and `status` from store. Click → `goTo('streak')` (or `'broken'` when status is broken) |
| `.mini-blumi` | 33-42, 179-183, 433 | `mascot/BlumiMascot size="mini"` | Duplicated CSS in HTML; `object-contain` instead of `cover` |
| `.bottomnav` (`.nav-i`, `.nav-d`) | 188-203, 437-442 | `layout/BottomNav` | Inicio / Billetera / "d" / Más; only Inicio is active |

## 3. Screen 2 · `#screen-racha` → `screens/Streak`

| HTML | Lines | React component | Notes |
|---|---|---|---|
| `.product` background | 208-214 | `layout/ProductScreen` (wrapper) | Shared by Streak, StreakBroken, Rewards, LogPurchase |
| `.prod-top` (`.back`, `.title`) | 216-226, 450-453 | `layout/ProductTopBar` props `title`, `onBack` | Back → `goTo('home')` |
| `.stage`, `.blumi-wrap`, `.halo`, `.blumi.is-lit` | 229-244, 455-461 | `mascot/BlumiMascot mood="happy"` (halo built in) | Image: `blumi-happy.webp` (fluffy 3D, replaces `Blumi1VG`) |
| `.streak-stat` (`.num`, `.lbl`) | 247-256, 463-466 | `streak/StreakStat` prop `weeks` | Gradient text |
| `.goal` (`.goal-head`, `.goal-range`, `.goal-track .seg[.done]`, `.goal-foot`) | 276-293, 469-480 | `streak/WeeklyGoal` props `count`, `target=3`, `range` | Range from `lib/dates.ts` (fixes "9-15 jun"). Footer copy depends on remaining purchases |
| `.metrics` / `.metric` (`.mlabel`, `.mval.accent`) | 296-303, 482-485 | `streak/MetricRow` + `ui/Metric` | Week points + multiplier from engine |
| `.blumi-says` (`.badge`, `p`) | 306-318, 487-490 | `mascot/BlumiSays` prop `children` | Message depends on state (1 left / goal met) |
| `.cta` "Ver mis recompensas" | 321-330, 492 | `ui/Button variant="primary"` → `goTo('rewards')` | Was `alert()` |
| `.week` / `.day` (`.dot`, `.done`, `.today`, `.dn`) | 259-273 | **Drop** (orphan CSS, no markup) | Daily tracker replaced by weekly goal |
| — | — | `ui/ProgressBar`, `ui/Chip` | Listed in plan phase 2; `.seg` covers progress, `.streak-pill`/`.loss-chip` map to `Chip` |

## 4. Screen 3 · `#screen-rota` → `screens/StreakBroken`

| HTML | Lines | React component | Notes |
|---|---|---|---|
| `#screen-rota{filter:saturate(.7)}` | 337 | Animated filter on `ProductScreen` (`desaturated` prop) | Animated in phase 6 |
| `.blumi.is-out` (`float-sad`) | 234, 508 | `BlumiMascot mood="ember-out"` | `blumi-ember-out.webp`, no halo |
| `.rota-head` (`h2`, `p`) | 339-341, 512-514 | Inline in `StreakBroken` | |
| `.loss-chip` | 342-347, 515-518 | `ui/Chip variant="loss"` | Lost points from store (not hardcoded 240) |
| `.cta` "Encender de nuevo" | 521 | `Button primary` → `store.reignite()` then `goTo('streak')` | Prototype went to home; plan says restart at week 1 |
| `.cta.ghost` "Recuérdame mañana" | 331-334, 522 | `Button variant="ghost"` → `store.setReminder()` + `ui/Toast` | Was `alert()` |

## 5. New screens (not in prototype)

| Screen | Component | Entry point |
|---|---|---|
| Rewards (mock catalog, simulated redeem) | `screens/Rewards` | "Ver mis recompensas" |
| Log purchase (pick merchant → +1 weekly goal) | `screens/LogPurchase` | Demo panel + TBD in-app entry (see question 3) |

## 6. State (`store/useBlumiStore.ts`)

| Field / action | Replaces in HTML |
|---|---|
| `screen`, `goTo()` | `go(id)` + `.active` class |
| `weeks`, `purchasesThisWeek`, `points`, `multiplier`, `status: 'active' \| 'broken'`, `lostPoints` | Hardcoded "5", "2 de 3", "240 pts", "x2", "240 puntos perdidos" |
| `reminderSet`, `setReminder()` | "Recuérdame mañana" alert |
| `registerPurchase()`, `closeWeek()`, `reignite()`, `reset()` | Pure functions in `lib/streakEngine.ts` (phase 4) |

## 7. Assets

| Prototype | Output (`src/assets/blumi/`) | Used in |
|---|---|---|
| `RachaEncendida3D.png` | `blumi-happy.webp` (515x600) | Home mini card, Streak |
| `RachaApagada3D.png` | `blumi-ember-out.webp` (515x600) | StreakBroken, home card when broken |
| `Blumi1VG.png` | `blumi-smooth-happy.webp` | Not used (style unified to fluffy) |
| `RachaEncendida.png` / `RachaApagada.png` | `blumi-happy-2d.webp` / `blumi-ember-out-2d.webp` | Not used; available if 2D is chosen |

Missing for planned moods: `worried` and `celebrating` have no art. See question 1.
