# PWA Audit

We audited the workspace for existing PWA files and configured capabilities.

## Current PWA Setup
- **Manifest**: No manifest file (`manifest.json` or `site.webmanifest`) exists.
- **Service Worker**: No Service Worker script exists.
- **Icons**: No standard PWA multi-size icons (192px, 512px, maskable) exist.
- **Caching & Offline Support**: Offline launches will currently fail since Vite output relies entirely on online network fetch.

## PWA Integration Strategy
Since the project uses Vite, we will integrate PWA capabilities using a custom Service Worker approach built into the Vite pipeline. This ensures complete control over:
- Dynamic build base path configurations (`/games/flowstate/` or `/`).
- Caching policies.
- Clean update states.
- Clean registration bounds.

## Service Worker Lifecycle & Updates
1. **Pre-caching**: Hashed JS bundles, CSS sheets, icons, and static templates will be cached during installation.
2. **Offline Interception**: Service Worker will intercept requests within its specific scope.
3. **Clean Update Detection**: When a new bundle is pushed, the SW transitions to `waiting` state. We will render a toast warning `New version ready` with `Reload` and `Later` action items.
4. **Clean Scope Capping**: The SW registration scope will be bound exactly to the base path (`/games/flowstate/` or `/`) to prevent capturing pages outside of the game scope.
5. **Autoplay Policies**: SW cleanup or installation will never wipe game progress (`localStorage` keys).
