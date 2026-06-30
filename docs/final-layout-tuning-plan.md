# Final Layout Tuning Plan

This document outlines the proposed changes to the visual design, spacing, focus cell behavior, and desktop scaling of **Flow State** to improve general quality without modifying game logic, data, or core visual assets.

---

## 1. Spacing Chain & Mobile Spacing Tuning

### Current Spacing Chain Analysis
- `.app` is a flex column with `height: 100dvh` and stretches to the full height of the viewport.
- `.mainContent` has `flex-grow: 1; display: flex; flex-direction: column; justify-content: center; align-items: center;`.
- `<Board />`'s root element `.boardWrapper` has `flex-grow: 1; display: flex; flex-direction: column; align-items: center; padding: 0.5rem 1.25rem;`.
- Because `.boardWrapper` has `flex-grow: 1`, it expands to fill the full height of `.mainContent`. However, the `.board` itself has `aspect-ratio: 1 / 1` and its size is limited by screen width on mobile. The leftover vertical space inside `.boardWrapper` accumulates at the bottom, below the instructions, creating a very large, empty gap between `.instructions` and `<Controls />`.
- `<Controls />` sits at the bottom of the screen (above the footer), separated from the board content by this variable empty space.

### Root Cause
The excessive spacing is caused by `.boardWrapper` having `flex-grow: 1` inside `.mainContent`, which pushes the instructions to the top (close to the board) and leaves all leftover flexbox height below the instructions, right above the Controls component.

### Proposed Spacing Approach
1. **Remove `flex-grow: 1`** from `.boardWrapper` in `Board.module.css`. This allows the board and instructions to group naturally as a single block.
2. In `App.module.css`, utilize **flexbox auto-margin distribution** to align the grouped blocks:
   - Header & LevelMeta remain pinned at the top.
   - `.mainContent` (which houses Board & Instructions) will have `margin-top: auto; flex-grow: 0;` (taking up space above it).
   - `<Controls />` will have `margin-bottom: auto; margin-top: 1.5rem;` (or a clamp-based margin of `24px` to `40px` like `1.5rem` to `2.5rem`).
   - This groups Board, Instructions, and Controls closely together, pushing the excess space to the top (between LevelMeta and Board) and to the bottom (below Controls, above Footer).
   - This keeps the controls in a natural touch zone, exactly `24px` to `40px` below the instructions, without floating to the bottom on tall screens.

---

## 2. Keyboard-Only Focus Cell Modality

### Current Behavior
- `focusCell` in `useKeyboardPath.ts` defaults to `{ row: 0, col: 0 }`.
- In `Board.tsx`, if the cell matches `focusCell`, the `.focused` class is applied.
- This causes the cell at `(0,0)` to show a dashed outline immediately upon page load, even if the user is playing with touch or mouse, leading to confusion.

### Proposed Modality Filtering
We can solve this purely in CSS using the browser's native `:focus-visible` pseudo-class applied to the parent `.board` container:
- The `.focused` cell styles (dashed border and background color overlay) will only be applied when the `.board` container has active `:focus-visible` state.
- If the user interacts using mouse/touch, `:focus-visible` is not active, so the focus outline remains hidden.
- If the user interacts using keyboard (Tabbing into the board), `:focus-visible` matches, and the active `focusCell` will render the dashed outline.
- **CSS Rule**:
  ```css
  .focused {
    /* No styling by default */
  }

  .board:focus-visible .focused {
    background-color: rgba(255, 255, 255, 0.05);
  }

  [data-theme="light"] .board:focus-visible .focused {
    background-color: rgba(0, 0, 0, 0.03);
  }

  .board:focus-visible .focused::after {
    content: "";
    position: absolute;
    top: 4px;
    left: 4px;
    right: 4px;
    bottom: 4px;
    border: 2px dashed var(--text-secondary);
    border-radius: 8px;
    opacity: 0.8;
    pointer-events: none;
  }
  ```

---

## 3. Desktop Board Sizing & Scaling

### Current Behavior
- `--max-app-width` is restricted to `480px` globally in `variables.css`.
- Both `#root` and `.board` are capped at `480px`, making the board look very small on large screens (1440px+).

### Proposed Sizing Approach
1. In `variables.css`, define `--max-app-width` dynamically using `clamp` to handle mobile sizing smoothly:
   ```css
   --max-app-width: clamp(320px, 90vw, 480px);
   ```
2. Add a media query for tablet and desktop screen widths (`@media (min-width: 768px)`) to expand the max width range:
   ```css
   @media (min-width: 768px) {
     :root {
       --max-app-width: clamp(480px, 70vw, 560px);
     }
   }
   ```
   - This lets the board scale up to a maximum of `560px` (which falls squarely in the requested `520px-600px` range).
   - Because `#root` is also bound by `--max-app-width`, Header, LevelMeta, Board, and Controls all expand in unison, keeping the visual column system perfectly aligned.
   - Using `clamp` prevents sudden jumps and scales smoothly.

---

## 4. Regression Risks & Visual QA Checklist

- **Regression Risks**:
  - *Risk*: Controls getting clipped on short landscape mobile screens.
    *Mitigation*: Setting `flex-grow: 0` and standard auto margins allows the layout to naturally scale down on short viewports.
  - *Risk*: Dotted cell not showing up when keyboard user navigates.
    *Mitigation*: We will verify keyboard navigation using Tab keys and arrow keys to ensure `:focus-visible` is triggered and the cell outline is visible.
- **Visual QA Plan**:
  - Verify layout responsiveness across 320px, 390px, 430px, 768px, 1440px, and 1920px viewports.
  - Confirm that mouse/touch clicks do not trigger the dotted outline.
  - Run all linter, typecheck, unit tests, and build checks.
