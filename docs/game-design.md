# Game Design: Flow State

## Mechanics & Rules
1.  **Grid Board:** Square grids of sizes 5x5, 6x6, and 7x7.
2.  **Endpoints:** Colored cells placed on the grid. Each color has exactly two endpoints (a pair).
3.  **Paths:** Orthogonal (horizontal/vertical) lines connecting matching endpoints.
    *   No diagonal moves.
    *   No path intersections or overlaps.
    *   No cell can contain more than one path.
    *   A path cannot cross itself (loop back).
    *   Paths can be drawn from either endpoint or from the open tip of an existing path.
4.  **Completion Conditions:**
    *   All endpoint pairs are connected.
    *   No path intersections.
    *   If `requiresFullCoverage` is `true`, 100% of the grid cells must be filled by paths/endpoints.

---

## Interaction Model

### Pointer (Touch & Mouse)
*   **Pointer Down:** Triggers only when clicking/touching an endpoint or the open tip of a path. Captures pointer.
*   **Pointer Move:** Tracks cell transitions.
    *   *Interpolation:* If the player drags quickly across cells, we compute the line between the last cell and the current cell, filling in missing orthogonal cells sequentially to prevent skipping.
    *   *Retraction:* If the player drags backward along their active path, the path is trimmed back (retracted) dynamically.
    *   *Invalid Moves:* If the player moves onto a cell occupied by a different completed path, the action is blocked without penalizing or breaking the path.
*   **Pointer Up:** Releases pointer capture, committing the current path state.

### Keyboard Navigation
*   **Focusable Grid:** The grid is focusable via `Tab`.
*   **Cell Selection:** Arrow keys navigate focus cell-by-cell inside the grid.
*   **Path Selection:** `Space` or `Enter` selects an endpoint or the end tip of a path to start drawing.
*   **Drawing Mode:** After selecting a path/endpoint, Arrow keys draw the path in the corresponding direction.
*   **Retract/Cancel:** `Escape` or `Backspace` retracts the active path or deselects the current path.

---

## Undo, Restart, and Hints
*   **Undo:** Restores the previous path state snapshot. Tracks move counts and reduces history stack size. Ctrl+Z is supported when the game is focused.
*   **Restart:** Resets the board to its initial state.
    *   If the user has made moves, show a subtle confirmation dialog.
    *   If no moves have been made, reset immediately.
*   **Hints:** Shows the next correct step according to the canonical solution.
    *   Highlights the next cell to draw for an incomplete path.
    *   Provides a subtle pulse/glow visual aid without automatically drawing it.
