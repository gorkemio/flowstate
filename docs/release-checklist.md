# Release Checklist

Use this checklist before releasing production builds to canonical path or subdomain targets.

## Pre-Release Checks
- [ ] Verify `npm run lint` finishes with **0 warnings and 0 errors**.
- [ ] Verify `npm run typecheck` finishes with **0 errors**.
- [ ] Verify `npm run test` runs and passes all unit tests.
- [ ] Verify that no `console.log` or debug wrappers are left in production source files.

## Audio Functional Verification
- [ ] Sound preference starts as disabled (muted) by default.
- [ ] Enabling sound plays a confirmation chime.
- [ ] Sound state is preserved in LocalStorage `preferences.soundEnabled` and loads correctly on refresh.
- [ ] Autoplay rejection is handled gracefully without crashing the UI.
- [ ] Fast pointer drags do not cause audio overlaps or screeching.
- [ ] Sound is muted when the browser tab is hidden or backgrounded.

## PWA & Deployment Verification
- [ ] Manifest file is fetched and parsed correctly with no validation errors in browser DevTools.
- [ ] Custom PWA icons are loaded. Maskable icon centers correctly.
- [ ] Service Worker registers successfully under the designated scope:
  - Scope: `/games/flowstate/` for path deployment.
  - Scope: `/` for subdomain deployment.
- [ ] First visit loads app resources; second visit successfully opens the app while completely offline.
- [ ] Offline actions (progress save, theme changes) persist in LocalStorage.
- [ ] Pushing a new version triggers the "New version ready" revalidation toast prompt.
- [ ] Tapping `Reload` on the update toast saves state and reloads correctly; tapping `Later` dismisses the toast.
- [ ] Canonical metadata tags are included in the header of the generated `index.html` file.
