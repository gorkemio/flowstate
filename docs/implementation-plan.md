# Implementation Plan

We will proceed in two logical phases to safely integrate Web Audio synthesis and Progressive Web App features.

---

## Phase 1: Web Audio Synthesis Engine

### Step 1.1: Audio Codebase Structure
Create the following files to manage audio effects separate from game logic:
- `src/audio/types.ts`: Define types for audio sound events, presets, and preferences.
- `src/audio/soundPresets.ts`: Write dynamic envelope generators using oscillator types, gain nodes, and filter nodes to produce ambient organic sound effects (Trace Tick, Level Start, Reset, Hint, Completed, Win Motif).
- `src/audio/audioEngine.ts`: Implement the class holding the `AudioContext`. Set up:
  - Autoplay compliance: lazy-init on user gestures.
  - Preference checks: do not instantiate nodes if sound is disabled.
  - Cooldown debounce: trace ticks throttled to 50ms.
  - Fade-out node cleanup: nodes fully disconnected on decay completion.
- `src/hooks/useGameAudio.ts`: Write a custom hook to interface the UI components with the `AudioEngine`.

### Step 1.2: UI Toggle & Preferences Integration
- Update `src/game/storage.ts` to include `soundEnabled` in the preferences schema (defaulting to `false`).
- Update `src/app/App.tsx` and the header to render a sound toggle button:
  - Mute/Unmute state represented visually using SVG icons.
  - Aria-label tags updating between `Enable game sounds` and `Disable game sounds`.
- Intercept game actions (drawing path, completing level, undo, restart, hint) and trigger the corresponding sound effects through `useGameAudio`.

---

## Phase 2: PWA & Base Path Deployment

### Step 2.1: Vite PWA Setup
- Configure dynamic base paths inside `vite.config.ts` depending on the environment variable `VITE_BASE_PATH`.
- Setup a custom build-time build pipeline using a clean, light Service Worker compilation strategy:
  - Generate a service worker script `sw.js` and register it on initialization.
  - Incorporatehashed asset caches.
- Provide matching package build scripts:
  - `npm run build:games`: compiles with base path `/games/flowstate/`
  - `npm run build:subdomain`: compiles with base path `/`
  - Update `build` and `preview` scripts to compile properly.

### Step 2.2: Manifest & Icon assets
- Place a valid `manifest.json` in the public directory.
- Configure PWA icons with correct maskable fields.
- Set up an update notification toast in `src/app/App.tsx` matching the design system (New version ready with Reload/Later buttons) that communicates with the Service Worker registration waiting states.
