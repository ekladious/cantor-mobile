# CantorHymns Mobile — Architecture Reference

> **For Claude:** Update this file immediately whenever a technical decision is made,
> a dependency is chosen, a data schema is defined, or a pattern is established.
> This is a living reference document, not a log — rewrite sections as understanding evolves.

---

## Decision Log

### 2026-03-03 — Firebase SDK: @react-native-firebase over JS SDK
**Decision:** Use `@react-native-firebase` (native SDK) instead of the `firebase` JS package.

**Reasoning:**
- Auth state backed by iOS Keychain — survives app kills and OS memory pressure
- Firestore disk-based offline cache is robust and production-ready on native
- `onSnapshot` listeners run on a native thread, keeping the JS thread free for UI and waveform
- Background Firestore sync and auth token refresh work correctly on native
- Sets up the architecture correctly for future offline download feature

**Trade-off accepted:** Requires a native build (EAS) rather than Expo Go. Expo Go is not
viable anyway because background audio is a hard requirement.

---

### 2026-03-03 — Build Strategy: EAS Build (cloud) over local Xcode
**Decision:** Use EAS Build for all native compilation.

**Reasoning:**
- No Xcode required for daily development or CI builds
- Apple Developer account created; EAS can handle signing in the cloud
- Routine development (JS changes) hot-reloads without rebuilds
- New native dependencies trigger a rebuild, which EAS handles in the cloud

**Rebuild triggers (must run `eas build --profile development --platform ios`):**
- Adding any new native package
- Changing `app.json` native config sections (plugins, permissions, infoPlist)
- Changing `eas.json` build profiles

---

### 2026-03-03 — Audio: expo-av for background playback
**Decision:** Use `expo-av` for audio.

**Reasoning:**
- First-party Expo module, well-maintained
- Supports background audio mode on iOS via `Audio.setAudioModeAsync`
- Lock screen / Now Playing metadata via `Audio.setAudioModeAsync` + AVNowPlayingInfo
- Future `expo-audio` (new API) can be migrated to when stable

**Required `app.json` config:**
```json
"ios": {
  "infoPlist": {
    "UIBackgroundModes": ["audio"]
  }
}
```

---

### 2026-03-03 — Waveform Rendering: Reanimated Worklets
**Decision:** Render waveform entirely on the UI thread using Reanimated 4 worklets.

**Reasoning:**
- Audio position updates at ~60fps; JS thread cannot guarantee this frame rate
- Reanimated worklets run on the UI thread independently of JS
- `react-native-reanimated` is already installed in the project

**Pattern:** Audio position stored in a `SharedValue<number>`. Waveform component reads
it directly on the UI thread via `useAnimatedStyle` or a custom worklet.

---

### 2026-03-03 — Styling: NativeWind
**Decision:** Use NativeWind (Tailwind for React Native).

**Reasoning:**
- Mirrors the Tailwind class naming from `cantor-web` — easier cross-reference
- Reduces custom StyleSheet boilerplate
- Supports dark mode via `dark:` variants

---

### 2026-03-03 — Navigation: expo-router
**Decision:** expo-router v6 (file-based routing), already installed.

**Tab structure:**
- `(tabs)/index` → Library (Genres list)
- `(tabs)/cantor-cloud` → CantorCloud playlist
- `(tabs)/search` → Search

**Stack routes:**
- `hymn/[id]` → Hymn detail (recordings list)
- `player/[recordingId]` → Full-screen player

---

### 2026-03-03 — Platform Priority: iOS first
**Decision:** Build and test on iOS first. Android deferred.

**Reasoning:** Apple Developer account created. Google Play account not yet created.
Architecture decisions should remain cross-platform — no iOS-only APIs in shared logic.

---

## Dependency Registry

> Updated as packages are installed. Includes the reason each was chosen.

| Package | Version | Purpose | Status |
|---|---|---|---|
| expo | ~54.0.33 | Core SDK | Installed (template) |
| expo-router | ~6.0.23 | File-based navigation | Installed (template) |
| react-native-reanimated | ~4.1.1 | UI-thread animations, waveform | Installed (template) |
| react-native-gesture-handler | ~2.28.0 | Gesture support | Installed (template) |
| @react-native-firebase/app | TBD | Firebase core (native SDK) | Pending |
| @react-native-firebase/auth | TBD | Anonymous auth, keychain persistence | Pending |
| @react-native-firebase/firestore | TBD | Real-time data, offline cache | Pending |
| @react-native-firebase/storage | TBD | MP3 audio + markdown lyrics | Pending |
| expo-av | TBD | Audio playback, background mode | Pending |
| nativewind | TBD | Tailwind styling for React Native | Pending |
| expo-build-properties | TBD | Required for useFrameworks: local (Firebase) | Pending |
| expo-font | TBD | Coptic font (Noto Sans Coptic) | Pending |
| zod | TBD | Firestore data validation | Installed |
| @react-native-firebase/app | latest | Firebase core (native SDK) | Installed |
| @react-native-firebase/auth | latest | Anonymous auth, keychain persistence | Installed |
| @react-native-firebase/firestore | latest | Real-time data, offline cache | Installed |
| @react-native-firebase/storage | latest | MP3 audio + markdown lyrics | Installed |
| expo-av | latest | Audio playback, background mode | Installed |
| nativewind | latest | Tailwind styling for React Native | Installed |
| expo-build-properties | latest | Required for useFrameworks: static (Firebase) | Installed |

---

## Firebase Data Schema

> To be populated in Phase 1 after reading `../cantor-web/src/firebase/firestore/`.
> Document Firestore collections, document shapes, and Storage file paths here.

---

## Directory Structure

```
cantor-mobile/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab bar config
│   │   ├── index.tsx            # Library — Genres list
│   │   ├── cantor-cloud.tsx     # CantorCloud playlist
│   │   └── search.tsx           # Search
│   ├── hymn/
│   │   └── [id].tsx             # Hymn detail — recordings list
│   ├── player/
│   │   └── [recordingId].tsx    # Full-screen player
│   └── _layout.tsx              # Root layout, Firebase init, Auth gate
├── components/
│   ├── player/
│   │   ├── AudioPlayer.tsx      # Playback controls UI
│   │   ├── Waveform.tsx         # Reanimated waveform visualization
│   │   ├── MarkerSystem.tsx     # Marker display and A-B loop controls
│   │   └── LyricsEngine.tsx     # Multi-language synchronized lyrics
│   ├── library/
│   │   ├── GenreList.tsx
│   │   ├── HymnList.tsx
│   │   └── RecordingList.tsx
│   └── ui/                      # Shared primitives (buttons, cards, etc.)
├── firebase/
│   └── index.ts                 # Firebase app initialization
├── hooks/
│   ├── useAuth.ts               # Anonymous auth, session persistence
│   ├── useDoc.ts                # Firestore single document listener
│   ├── useCollection.ts         # Firestore collection listener
│   └── useAudioPlayer.ts        # Audio state, playback controls
├── constants/
│   └── theme.ts                 # Colors, typography, spacing
├── docs/
│   ├── ARCHITECTURE.md          # This file
│   └── DEVLOG.md                # Session-by-session log
└── CLAUDE.md                    # Session briefing for Claude
```

---

## Key Patterns

### Firebase Access Pattern
All Firestore/Auth/Storage access must go through hooks. Components never call Firebase directly.

```typescript
// ✅ Correct
const { data: hymn } = useDoc<Hymn>('hymns', hymnId)

// ❌ Wrong — never in a component
const hymn = await firestore().collection('hymns').doc(hymnId).get()
```

### Reanimated Waveform Pattern
Audio position is a `SharedValue` updated by the audio player hook. The waveform reads
it on the UI thread without crossing the JS bridge.

```typescript
// In useAudioPlayer.ts
const position = useSharedValue(0)

// In Waveform.tsx — runs on UI thread
const animatedStyle = useAnimatedStyle(() => {
  'worklet'
  return { transform: [{ translateX: -position.value * PIXELS_PER_SECOND }] }
})
```

### Navigation Pattern
```typescript
// Navigating to player
router.push(`/player/${recordingId}`)

// Navigating back
router.back()
```
