# CantorHymns Mobile — Development Log

> **For Claude:** Append a new entry to this file at the end of every session.
> Never edit past entries — this is an append-only chronological record.
> Format: `## YYYY-MM-DD — Phase X: Description`

---

## 2026-03-03 — Pre-Development: Planning & Setup

### Goal
Establish project memory system, finalize architecture decisions, and prepare for Phase 0.

### What Was Decided

**Firebase SDK:** Chose `@react-native-firebase` (native SDK) over the JS `firebase` package.
Reasons: iOS Keychain auth persistence, robust Firestore offline cache, native-thread listeners,
better background reliability. Full rationale in `docs/ARCHITECTURE.md`.

**Build strategy:** EAS Build (cloud compilation). No Xcode required for builds.
Apple Developer account created today (2026-03-03). Android deferred.

**Audio:** `expo-av` with `UIBackgroundModes: audio` in `app.json`.

**Waveform:** Reanimated 4 worklets running on the UI thread via `SharedValue<number>`
for audio position.

**Styling:** NativeWind (Tailwind for React Native).

**Testing:** Physical iPhone via EAS development build. iOS Simulator available for layout work.
Expo Go is not viable — background audio is a hard blocker.

**Development philosophy:** Mobile-native design, not a port of the web app.
Web app at `../cantor-web` used as reference for data shapes and feature logic only.

### What Was Created
- `CLAUDE.md` — session briefing with automation rules and full roadmap
- `docs/ARCHITECTURE.md` — living technical reference with all decisions above
- `docs/DEVLOG.md` — this file

### What's Next
Phase 0: EAS CLI setup, first development build, dev build installed on iPhone.

---

## 2026-03-03 — Phase 0: Environment Setup & Template Cleanup

### Goal
Configure EAS, clean Expo template, set up project structure, install dependencies.

### What Worked
- EAS CLI already installed (v18.0.5), logged in as `ekladious`
- `app.json` updated: app name → "Cantor", bundle ID → `com.cantorhymns.app`, scheme → `cantorhymns`, `supportsTablet: true`, `UIBackgroundModes: ["audio"]`
- `eas.json` created with development, preview, production build profiles
- All Expo template boilerplate deleted (haptic-tab, hello-wave, parallax-scroll-view, themed-text, themed-view, icon-symbol, collapsible, use-color-scheme, use-theme-color, reset-project script)
- Full directory skeleton created matching ARCHITECTURE.md
- Clean placeholder screens written for all routes: Library, CantorCloud, Search, Hymn [id], Player [recordingId]
- `constants/theme.ts` replaced with project-specific color tokens (light + dark)

### What Failed / Blocked
- EAS build not yet triggered — Apple Developer account is **pending activation** (created 2026-03-03, typically activates within 24-48 hours)
- First EAS build attempt failed: `eas.json` had empty strings in `submit.production.ios` fields → fixed by removing those fields
- Apple Developer Portal auth failed with error -22320 (Federated Authentication) — resolved by noting that App Store Connect API Key will be needed once account activates

### Decisions Made
- `supportsTablet: true` — app targets iPhone and iPad as equal priorities
- App display name: "Cantor"
- Bundle identifier: `com.cantorhymns.app` (permanent, based on cantorhymns.com domain)
- URL scheme: `cantorhymns` (used for deep linking)

### Commands Run
- `eas whoami` → confirmed logged in as `ekladious`

### What's Next
1. Wait for Apple Developer account activation email
2. Once active: create App Store Connect API Key (Key ID + Issuer ID + .p8 file)
3. Run: `eas build --profile development --platform ios`
4. Install dev build on iPhone
5. Proceed to Phase 1: install @react-native-firebase, expo-av, NativeWind

---

## 2026-03-03 — Phase 1: Foundation (partial — pending EAS build)

### Goal
Install all native dependencies, configure Firebase, write auth and Firestore hooks,
set up NativeWind, wire navigation shell.

### What Worked
- All Phase 1 packages installed via `npm install`:
  `@react-native-firebase/app`, `/auth`, `/firestore`, `/storage`,
  `expo-av`, `expo-build-properties`, `nativewind`, `zod`, `tailwindcss`
- `app.json` updated: added `@react-native-firebase/app` plugin,
  `expo-build-properties` plugin with `useFrameworks: static` (required for Firebase on iOS),
  fixed duplicate `UIBackgroundModes` entry
- `firebase/index.ts` — re-exports `auth`, `firestore`, `storage` instances;
  no manual init needed (`@react-native-firebase` reads `GoogleService-Info.plist` natively)
- `hooks/useAuth.ts` — anonymous auth with `onAuthStateChanged` listener;
  signs in anonymously if no session, persists via iOS Keychain
- `hooks/useDoc.ts` — real-time single document subscription with typed generics
- `hooks/useCollection.ts` — real-time collection subscription with optional query builder
- `tailwind.config.js` — configured with NativeWind preset and correct content paths
- `global.css` — created with `@tailwind` directives
- `app/_layout.tsx` — imports `global.css` for NativeWind, gates rendering on auth ready state
- NativeWind design decision: cleaner than `StyleSheet`, mirrors web Tailwind naming

### What Failed
- `npx expo install` failed (network error fetching React Native Directory compatibility data)
  → fell back to `npm install`, worked fine

### Decisions Made
- `useFrameworks: static` (not `local`) — static is the correct value for
  `expo-build-properties` with `@react-native-firebase` on Expo SDK 54
- Auth gate in root layout: show `ActivityIndicator` until anonymous session is ready,
  prevents any screen from rendering without a valid Firebase user
- `useCollection` uses a `queryBuilder` function pattern instead of accepting a pre-built
  query object — avoids the memoization footgun seen in the web app's `useCollection`

### Remaining Blockers for Phase 1 Completion
- `GoogleService-Info.plist` — must be downloaded from Firebase Console and placed
  in the project root before the EAS build. Requires Apple Developer account activation.
- EAS dev build — must be rebuilt to include the new native Firebase packages.

### Commands Run
- `npm install @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/firestore @react-native-firebase/storage expo-av expo-build-properties zod`
- `npm install nativewind && npm install --save-dev tailwindcss`
- `npx tailwindcss init`

### What's Next
1. Apple Developer account activation (pending)
2. Download `GoogleService-Info.plist` from Firebase Console → place in project root
3. `eas build --profile development --platform ios`
4. Install dev build on iPhone and verify auth + Firestore working
