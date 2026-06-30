# Task List: Audio, PWA & Deployment

## Phase 1: Web Audio Ses Sistemi
- [x] Add sound preference types to `src/game/storage.ts` schema (defaulting `soundEnabled` to false).
- [x] Implement `src/audio/types.ts` holding event IDs and presets.
- [x] Implement `src/audio/soundPresets.ts` synthesizing sounds using sine/triangle envelope sweeps.
- [x] Implement `src/audio/audioEngine.ts` containing:
  - AudioContext initialization.
  - Node cleanup logic to prevent leaks.
  - Cooldown throttle of 50ms for trace ticks.
  - Safety check fallbacks.
- [x] Create `src/hooks/useGameAudio.ts` hook.
- [x] Add Mute/Unmute audio button to header with SVG icons and dynamic accessibility labels.
- [x] Integrate sound triggers into gameplay actions (trace, complete, undo, restart, hint, win).
- [x] Write unit tests for audio preferences and toggle buttons in `src/tests/audio.test.tsx`.

## Phase 2: PWA, Service Worker & Deployment
- [x] Configure `vite.config.ts` to support dynamic environment base paths.
- [x] Add build commands in `package.json` for games path and subdomain base targets.
- [x] Create a valid `public/manifest.json` with correct start URLs and scopes.
- [x] Create PWA icons in `public/icons` (192px, 512px, maskable formats).
- [x] Implement a lightweight Service Worker registration setup in `src/main.tsx` or a helper.
- [x] Write `public/sw.js` supporting revalidation caches and client notifications.
- [x] Implement a notification toast ("New version ready") in `src/app/App.tsx` that triggers reloads.
- [x] Write PWA path resolution tests.

## Phase 3: QA & Verification
- [x] Verify `npm run lint` has 0 warnings.
- [x] Verify `npm run typecheck` passes.
- [x] Verify `npm run test` passes.
- [x] Run production builds and verify folder output paths.
- [x] Run local physical device QA checks (Safari/Chrome matrix) or record results.
