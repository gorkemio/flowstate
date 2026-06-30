# Visual QA and Layout Checklist: Flow State

This checklist ensures visual quality and layout consistency across diverse screen dimensions.

---

## 1. Viewport Validation Matrix
The game must be verified in the following resolutions:
*   **320 x 568** (iPhone SE Small Screen)
*   **375 x 667** (iPhone 7/8 Medium)
*   **390 x 844** (iPhone 12/13/14)
*   **412 x 915 / 430 x 932** (High-end Android and Pro Max screens)
*   **768 x 1024** (iPad Portrait)
*   **1440 x 900 / 1920 x 1080** (Desktop resolutions)

---

## 2. Checklists

### Grid & Alignment
*   [ ] Grid is perfectly centered vertically and horizontally on mobile screens.
*   [ ] Grid scales down dynamically on smaller screens (`320x568`) without overflowing viewport.
*   [ ] Grid maintains a strict `1:1` square aspect ratio.
*   [ ] Header margins do not squeeze the grid out of the screen.

### Color and Theme Consistency
*   [ ] Dark mode is default, with a dark warm/neutral background (e.g. `#121214`).
*   [ ] Path colors (coral, amber, emerald, etc.) contrast against the dark background (WCAG AA).
*   [ ] Endpoints have distinct interior icons/letters to support color-blind users.
*   [ ] Hover styles on buttons are clean and use a subtle opacity/scale shift (no harsh transitions).

### Mobile Gesture Controls
*   [ ] Fast dragging does not skip grid cells.
*   [ ] Dragging on grid does not cause the page to scroll or zoom (appropriate `touch-action` set).
*   [ ] No text selection overlays appear when touching grid components.
*   [ ] Safe-area inset paddings are respected on iOS and Android notch displays.

### Modal and Overlay Spacing
*   [ ] Level completion card fits on smaller viewports.
*   [ ] Focus remains trapped inside active modals.
*   [ ] Background is dimmed with a subtle transparent wash.
*   [ ] Tapping `Escape` closes the level picker and help screens.
