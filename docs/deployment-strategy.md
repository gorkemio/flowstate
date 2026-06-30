# Deployment Strategy

This document details base path configuration, canonical URLs, and caching policies for hosting the game under path-based or dedicated subdomain configurations.

## Primary Canonical URL
- **Primary Address**: `https://gorkem.io/games/flowstate/`
- **Canonical Configuration**: The page must link dynamically or declare canonical metadata referencing the primary path:
  ```html
  <link rel="canonical" href="https://gorkem.io/games/flowstate/" />
  ```

## Alternating Target Subdomain
- **Alternative Address**: `https://flowstate.gorkem.io/`
- **Subdomain Configuration**: If hosted under this URL, it can serve the game at the root directory (`/`). In this scenario, redirects from the root subdomain to the primary canonical URL are recommended to consolidate search authority.

## Base Path Configuration
- We will configure Vite build properties to set the base path depending on env variables:
  - **Path Deployment**: `/games/flowstate/`
  - **Subdomain Deployment**: `/`
- All relative resources in HTML, CSS, JavaScript, manifest, and service worker registration will reference this base path.
- The Service Worker registration scope will match this base path dynamically.

## Recommended Cache-Control Headers

### Application Shell (Short-term/Revalidate)
For `index.html`, `manifest.json`, and `sw.js`, caching must require revalidation to ensure instant updates:
```http
Cache-Control: public, max-age=0, must-revalidate
```

### Hashed Production Assets (Long-term/Immutable)
For compiled assets in `dist/assets/*` (JavaScript, CSS, fonts) and images:
```http
Cache-Control: public, max-age=31536000, immutable
```
