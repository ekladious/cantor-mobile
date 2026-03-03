# CantorHymns Mobile — Session Briefing

> **For Claude:** Read this file plus `docs/DEVLOG.md` and `docs/ARCHITECTURE.md` at the
> start of every session before doing anything else. Follow the automation rules below.

---

## Automation Rules (Claude must follow these without being asked)

1. **Session start:** Read `CLAUDE.md`, `docs/DEVLOG.md`, and `docs/ARCHITECTURE.md` in full.
2. **During session:** Update `docs/ARCHITECTURE.md` immediately whenever a technical decision is made, a dependency is chosen, a schema is defined, or a pattern is established.
3. **Session end:** Append a new dated entry to `docs/DEVLOG.md` covering what was attempted, what worked, what failed, exact errors and fixes, commands run, and decisions made.
4. **Phase updates:** After completing any checklist item below, mark it `[x]` in this file.
5. **Never ask the user to update any of these files** — do it autonomously.

---

## Project Overview

React Native (Expo) mobile app for Coptic hymns — a ground-up mobile-native build
inspired by (not copied from) the web app at `../cantor-web`.
Goal: a higher-quality, long-term mobile experience.

**Web reference:** `../cantor-web` — read source files for logic and data shape reference,
but design mobile-native solutions rather than porting web code directly.

---

## Current Status

**Active Phase:** Phase 1 — Foundation (in progress)
**Last Session:** 2026-03-03
**Active Blockers:** None

---

## Tech Stack

### Web Reference (`../cantor-web`)
- Next.js 15, React 19, Tailwind CSS, ShadCN UI
- Firebase: Firestore, Anonymous Auth, Storage (MP3 audio + Markdown lyrics)
- Custom audio player: waveform, markers, A-B looping
- Multi-language lyrics: English, Coptic, Arabic (RTL)
- Hierarchical library: Genres → Hymns → Recordings
- CantorCloud: randomized continuous-play playlist
- Search: pre-calculated search maps

### Mobile (this repo)
- Expo SDK 54, React Native 0.81
- expo-router v6 (file-based routing) — already installed
- React Native Reanimated 4 + Gesture Handler — already installed
- TypeScript
- `@react-native-firebase` (native SDK) — chosen over JS SDK for auth persistence, Firestore offline cache, and background reliability
- `expo-av` — audio playback with background mode
- NativeWind — Tailwind-style styling
- EAS Build — cloud compilation (no Xcode required for builds)

### Platform Targets
- iOS first (Apple Developer account created 2026-03-03)
- Android deferred — set up Google Play account when ready

---

## Non-Negotiable Requirements

1. **Background audio** — playback continues when app is backgrounded or screen locked
2. **Lock screen controls** — hymn title, cantor name, artwork; next/prev commands
3. **Anonymous Firebase Auth** — session persists across app restarts (keychain-backed)
4. **High-performance waveform** — high frame rate scrolling during playback (Reanimated worklets)
5. **Offline capability** — architecture must support future "download for offline"
6. **RTL text** — Arabic lyrics render correctly

---

## Roadmap & Progress

### Phase 0: Environment Setup
- [ ] EAS CLI installed and logged in
- [ ] EAS project initialized (`eas init`)
- [ ] Apple Developer Team ID added to `eas.json`
- [ ] `eas.json` build profiles configured (development, preview, production)
- [ ] First development build triggered (`eas build --profile development --platform ios`)
- [ ] Dev build installed on iPhone
- [ ] Metro bundler confirmed connecting to device

### Phase 1: Foundation — Firebase, Auth, Navigation Shell
- [x] `@react-native-firebase/app`, `/auth`, `/firestore`, `/storage` installed
- [ ] `GoogleService-Info.plist` added and EAS configured to include it
- [x] `expo-build-properties` plugin configured (`useFrameworks: static`)
- [x] Firebase initialized in `firebase/index.ts`
- [x] Anonymous auth hook (`hooks/useAuth.ts`) — persists across restarts
- [x] Firestore hooks: `hooks/useDoc.ts`, `hooks/useCollection.ts`
- [x] Tab navigation shell: Library, CantorCloud, Search
- [ ] Rebuild dev build with new native dependencies

### Phase 2: Library Navigation
- [ ] Genres list screen
- [ ] Hymns list screen (per genre)
- [ ] Recordings list screen (per hymn)
- [ ] Shared list item components

### Phase 3: Audio Player Core
- [ ] `expo-av` installed and background mode configured in `app.json`
- [ ] `hooks/useAudioPlayer.ts` — load, play, pause, seek, track position
- [ ] Lock screen / Now Playing controls (AVNowPlayingInfo equivalent via expo-av)
- [ ] Basic player UI screen

### Phase 4: Waveform & Marker System
- [ ] Waveform data loading from Firebase Storage
- [ ] Waveform rendering with Reanimated worklets (UI thread)
- [ ] Scrolling playhead synchronized to audio position
- [ ] Marker loading and display
- [ ] A-B loop logic

### Phase 5: Lyrics Engine
- [ ] Markdown lyrics fetch from Firebase Storage
- [ ] Multi-language display: English, Coptic, Arabic
- [ ] RTL layout for Arabic
- [ ] Coptic font (`Noto Sans Coptic`) via `expo-font`
- [ ] Font size controls
- [ ] Expandable lyric view

### Phase 6: CantorCloud & Search
- [ ] Randomized continuous-play playlist with queue management
- [ ] Global search using pre-calculated search maps from Firestore
- [ ] Search UI (modal or dedicated screen)

### Phase 7: Polish & Production
- [ ] Offline download architecture
- [ ] Transitions and animations
- [ ] Dark mode
- [ ] App icon and splash screen
- [ ] EAS production build
- [ ] App Store submission via `eas submit`

---

## Conventions & Patterns
> See `docs/ARCHITECTURE.md` for full detail on each of these.

- All Firebase access through hooks — never inline in components
- Reanimated worklets (`'worklet'`) for all UI-thread rendering (waveform, animations)
- expo-router `Link` / `router.push` for navigation — never React Navigation directly
- TypeScript strict mode throughout
- Zod for Firestore data shape validation

---

## Web Source Reference Map

| Mobile Feature | Web Reference File |
|---|---|
| Firebase config | `../cantor-web/src/firebase/config.ts` |
| Auth hook | `../cantor-web/src/firebase/auth/use-user.tsx` |
| Firestore hooks | `../cantor-web/src/firebase/firestore/` |
| Audio player | `../cantor-web/src/components/hymn-player.tsx` |
| Lyrics engine | Inside `hymn-player.tsx` |
| Library / Genre list | `../cantor-web/src/components/genre-hymn-list.tsx` |
| Search | `../cantor-web/src/components/hymn-search-dialog.tsx` |
| CantorCloud | `../cantor-web/src/app/cantor-cloud/` |
| Hymn page | `../cantor-web/src/app/hymn/` |
