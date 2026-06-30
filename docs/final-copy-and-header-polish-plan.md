# Final Copy & Header Polish Plan

This document details the modifications to the Level Metadata display (Progress vs. Completed) and the Header Utility Action buttons to satisfy high-quality mobile UX, strict accessibility compliance, and visual balance.

---

## 1. Level Metadata - Copy Tuning

### Current Implementation & Issue
- Currently, the metadata panel renders a card:
  - Label: `Progress`
  - Value: `{completedCount}/{totalCount}`
- `completedCount` is populated by `Object.keys(store.completedLevels).length`, which represents the count of unique levels completed by the player.
- **Problem**: If the player finishes Level 5, then navigates back to Level 2 using the picker, the panel displays "Progress 5/18" while the title says "Level 02". This is confusing as "Progress" implies they are currently on Level 5.

### Proposed Improvement
- We will change the label from `Progress` to `Completed` to accurately represent the quantity of completed puzzles.
- **Label**: `COMPLETED`
- **Value**: `5/18`
- **Calculation Logic**:
  - The source is already the unique completed levels registry (`store.completedLevels`).
  - Re-playing a completed level does not duplicate its key in LocalStorage, keeping the count correct.
  - Changing the active level does not modify this completed count.
- **Accessibility**:
  - The stat card will receive a clear semantic aria-label: `aria-label="Completed levels: 5 of 18"`.

---

## 2. Mobile Header - Buttons & Targets Tuning

### Current Implementation & Issue
- Currently, the header renders 3 buttons (`soundToggle`, `help`, `themeToggle`) inside `.actions` flex container.
- `.iconBtn` is styled with `width: 40px` and `height: 40px`.
- **Problem**: The recommended minimum touch target for mobile actions is **44x44px** (to ensure accurate touch selection without miss-taps).

### Proposed Improvement
- Update `.iconBtn` dimensions to `width: 44px` and `height: 44px`.
- Add `display: inline-flex; align-items: center; justify-content: center;` to center the SVG icons within the button containers.
- **Width Calculations for 320px Viewport**:
  - Available width: `320px`
  - Horizontal padding: `1rem` (16px) left/right -> `32px` total.
  - Net content width: `288px`
  - `.actions` width: 3 buttons * 44px + 2 gaps * 8px = `148px`.
  - `.brand` width: Title ("Flow State") + Tagline occupies roughly `110px`.
  - Total combined width: 110px + 148px = `258px` (well under the `288px` limit).
  - This leaves `30px` of space between the brand title and the action buttons, fitting cleanly in a single line without wrapping.
- **Accessibility & Focus**:
  - Ensure focus rings (`focus-visible`) are centered and fully visible around the expanded 44px border.
  - Preserve original vector dimensions (`20x20` SVG paths) to keep the design clean.

---

## 3. Regression Risks & Visual QA Checklist

- **Regression Risks**:
  - *Risk*: Text wrapping on `.completed` label.
    *Mitigation*: The grid column sizes will adapt to the uppercase label. We will verify `COMPLETED` does not overflow or clip.
  - *Risk*: Safe area inset conflicts in PWA standalone mode.
    *Mitigation*: Safe area margins are defined in `variables.css` and will remain fully functional.
- **Visual QA Plan**:
  - Verify layout responsiveness across 320px, 360px, 375px, 390px, 430px, 768px, and 1440px viewports.
  - Confirm the exact value calculations for Completed levels.
