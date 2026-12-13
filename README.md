# FitTrack: Fitness & Habit Tracker

A fitness and habit tracker for Android and iOS: workouts, daily steps, water intake and streaks, with weekly and monthly charts.
Built with **React Native (Expo) + TypeScript**, **Zustand**, **TanStack React Query**, **Reanimated** and **Gesture Handler**, tested with **Jest** and **React Native Testing Library**, and checked on every push by **GitHub Actions**.

Features: animated progress rings, swipe-to-delete workouts, animated bar charts, streaks (current and best), dark mode (system, light or dark), and offline-first local storage. No account or server needed.

---

## Run it

```bash
npm install
npx expo start        # scan the QR code with Expo Go
```

Everything runs in Expo Go. Step counting needs a real phone (simulators have no motion sensor).

```bash
npm run lint          # ESLint (eslint-config-expo)
npm run typecheck     # tsc --noEmit
npm test              # Jest + React Native Testing Library (18 tests)
```

Release builds: see [store/listing.md](store/listing.md) (EAS Build → Play internal testing and TestFlight).

---

## Architecture

```mermaid
flowchart LR
  UI["Screens (Expo Router tabs)"] -->|selectors| Z[Zustand store]
  Z -. persist middleware .-> AS[(AsyncStorage)]
  UI --> RQ[React Query]
  RQ --> Ped[Pedometer sensor]
  RQ -. persisted cache .-> AS
  UI --> C["Components<br/>ProgressRing · BarChart · SwipeToDelete"]
  C --> RA[Reanimated · Gesture Handler]
  Z --> S["lib/stats.ts<br/>pure functions"]
```

```
src/
  app/                    Expo Router
    _layout.tsx           GestureHandlerRootView, React Query (persisted), theme, stack
    (tabs)/               Today · Workouts · Progress · Settings
    add-workout.tsx       modal form
  store/useFitStore.ts    Zustand store + persist middleware
  hooks/useSteps.ts       React Query around the Pedometer
  lib/stats.ts            streaks, daily series, weekly totals (pure, unit-tested)
  lib/dates.ts            local-date helpers
  components/             ProgressRing, BarChart, SwipeToDelete, WaterCard, Card
  theme.ts                light/dark palettes + useTheme()
__tests__/                Jest tests
.github/workflows/ci.yml  lint + type-check + tests on every push and PR
```

---

## How the key parts work

### Two kinds of state, two tools
- **Zustand** holds app data the user creates: workouts, water, goals, theme. Components subscribe to just the slice they need, for example `useFitStore((s) => s.goals)`, so changing water doesn't re-render the workout list. No providers or boilerplate.
- **React Query** handles **async data we don't own**: step counts from the motion sensor. It gives caching, loading state, retries, refetch every minute and refetch when the app returns to the foreground (`focusManager` + `AppState`).

### Offline-first
- Zustand's `persist` middleware saves the store to **AsyncStorage** and restores it on launch (`partialize` keeps functions out of storage; `version` allows migrations later).
- React Query's cache is persisted too (`PersistQueryClientProvider`), so the last step counts show instantly before the sensor answers.
- There is no server, so every feature works with no network.

### Steps
iOS can read step history (`getStepCountAsync`), so the week's steps come from there. Android can't read history through Expo, so it counts live steps while the app is open (`watchStepCount`). This platform difference is handled inside `useSteps.ts`, and screens just get a number.

### Animations (Reanimated)
- **ProgressRing**: an SVG circle whose stroke is one long dash; animating `strokeDashoffset` with `useAnimatedProps` + `withTiming` "fills" the ring. It runs on the UI thread, so it stays at 60 fps even when JS is busy.
- **BarChart**: each bar's height is a shared value animated with `withSpring`, staggered with `withDelay`.

### Gestures (Gesture Handler)
**SwipeToDelete** uses `usePanGesture`. `activeOffsetX` / `failOffsetY` make it start only on a clear horizontal swipe so vertical list scrolling still works. The row follows the finger on the UI thread; past the threshold it slides out and calls `onDelete` back on the JS thread with `scheduleOnRN`; otherwise it springs back.

### Streaks (`lib/stats.ts`)
Current streak = consecutive days with a workout counting back from today; if today has nothing yet, counting starts from yesterday so the streak isn't "broken" in the morning. Dates are stored as local `YYYY-MM-DD` keys to avoid time-zone bugs.

### Dark mode
`useTheme()` uses the phone's `useColorScheme()` unless the user picked light or dark in Settings (stored in Zustand).

### Testing
- **Unit tests** for the pure logic: streaks (gaps, today-not-yet-logged, month boundaries), daily and weekly aggregation, the store's actions.
- **Component tests** with React Native Testing Library: `WaterCard` and the add-workout form are tested the way a user uses them (press buttons by accessibility label, check visible text), not by internal state.
- Reanimated and Worklets ship Jest mocks, set up in `jest.setup.ts`, plus the AsyncStorage mock.
- **CI**: GitHub Actions runs lint, type-check and tests on every push and pull request.

---

## Interview cheat sheet

**Why Zustand and React Query together?** Different jobs: Zustand for client state the user owns, React Query for async data with caching and refetching. Mixing both into one store means re-implementing caching by hand.

**Why Reanimated instead of the Animated API?** Animations and gestures run on the UI thread as worklets, so they stay smooth even if JavaScript is busy rendering.

**How do you test animations?** I test behaviour, not frames: logic lives in pure functions with unit tests, components are tested through what the user sees, and Reanimated's Jest mock runs animations synchronously.

**How would you add a backend?** Keep Zustand as the local source of truth and add a sync queue: write locally first, push changes with React Query mutations when online, and resolve conflicts by `updatedAt`.

**What would you improve?** Health Connect / HealthKit integration for step history on Android, reminders with local notifications, E2E tests with Maestro, and accessibility labels on every chart bar.
