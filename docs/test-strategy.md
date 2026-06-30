# Test Strategy

This document outlines the automated testing procedures for validating our new Web Audio system and Progressive Web App configuration.

## 1. Web Audio Unit Tests
We will add new tests to `src/tests/audio.test.tsx` to verify sound engines and preferences:
- **Default Preference**: Verify `loadProgress()` initializes with `soundEnabled: false` inside preferences store.
- **Preferences Save/Restore**: Verify toggle state correctly saves and restores `soundEnabled` value from/to `localStorage`.
- **Mute Compliance**: Verify that when `soundEnabled` is false, `audioEngine` does not instantiate oscillators or gain nodes.
- **Autoplay Graceful Rejection**: Verify that if `AudioContext.resume()` throws or returns a rejected promise, the error is caught safely without throwing global exceptions.
- **Aria Labels**: Verify that the audio toggle button renders with `Enable game sounds` when muted, and `Disable game sounds` when unmuted.

## 2. PWA & Build Verification
We will add tests to verify path resolution and scope bounds:
- **Build Output Directory**: Verify `dist/` builds with correct relative base assets depending on base parameters.
- **Manifest Scope Match**: Verify PWA scope is capped to `/games/flowstate/` during path-bound builds and `/` during root builds.
- **Update Dialog Accessibility**: Verify update toast elements render in the DOM when a waiting SW is active, and have correct interactive roles.
