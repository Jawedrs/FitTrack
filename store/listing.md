# Store listing (Google Play and App Store)

**App name:** FitTrack: Fitness & Habit Tracker
**Short description (80 chars):** Track workouts, steps, water and streaks. Private, offline, no account needed.

**Full description:**
FitTrack helps you build healthy habits with a simple daily view.

- Progress rings for steps and workout minutes
- Log workouts in seconds: running, walking, cycling, strength, yoga, HIIT
- Water tracker with one-tap quick add
- Streaks that keep you motivated
- Weekly and monthly charts
- Dark mode
- Works fully offline. Your data stays on your phone. No sign-up.

**Category:** Health & Fitness
**Content rating:** Everyone
**Privacy:** No data collected or shared. Step data is read on-device from the motion sensor and never leaves the phone.

**Screenshots needed:** Today (light), Today (dark), Progress, Workouts, Log workout. Phone 1080×1920 / iPhone 6.7" 1290×2796.

## Release steps
1. `npx eas-cli build --profile production --platform all`
2. Android: `npx eas-cli submit -p android` → Play Console **Internal testing** track (needs a Play service account JSON, not committed).
3. iOS: `npx eas-cli submit -p ios` → **TestFlight**, then add internal testers in App Store Connect.
