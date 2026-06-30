# Technical Architecture: Flow State

## Technology Stack
*   **Framework:** Vite + React + TypeScript.
*   **State Management:** Pure React `useReducer` for deterministic game state transitions, coupled with custom hooks for pointer and keyboard event processing.
*   **Styling:** CSS Modules using CSS variables for clean separation of concerns and dynamic theme management (Dark Mode by default).
*   **Testing:** Vitest and React Testing Library for unit and component testing.

---

## File Structure
```
src/
├── app/
│   ├── App.tsx             # Main App Layout and Routing
│   └── main.tsx            # Entrypoint
├── components/
│   ├── Board/              # Render Grid, Endpoints, SVG Paths
│   ├── Controls/           # Undo, Restart, Hint, Level Picker buttons
│   ├── LevelPicker/        # Modal sheet to select packs/levels
│   ├── CompletionModal/    # Accessible modal sheet triggered on win
│   ├── HelpModal/          # Info overlay describing rules and controls
│   └── Header/             # App name, tagline, theme toggle
├── game/
│   ├── types.ts            # Domain types (Level, Endpoint, Path, State)
│   ├── levels.ts           # Predefined level pack data
│   ├── levelValidator.ts   # Pure functions to validate level configuration and solution
│   ├── pathRules.ts        # Pure boundary and collision checker logic
│   ├── pathReducer.ts      # Game action reducer (pure logic)
│   ├── storage.ts          # LocalStorage schema validation and parsing
│   └── constants.ts        # Board dimensions, colors, magic number replacements
├── hooks/
│   ├── useFlowGame.ts      # Custom hook binding game state and reducer
│   ├── usePointerPath.ts   # Pointer event management (drawing/retracting/interpolation)
│   └── useKeyboardPath.ts  # Keyboard navigation & drawing listeners
├── styles/
│   ├── variables.css       # Theme tokens, font configurations, transition timings
│   └── index.css           # Global resets and structural layout styles
└── tests/                  # Unit, Integration, and Component tests
```

---

## Game State Model
The game state is managed by a reducer implementing:
*   `activeLevelId`: Current active level ID.
*   `paths`: Key-value map of `pairId` -> `GridPosition[]` tracking drawing paths.
*   `history`: Array of past path state snapshots (for undo/redo support).
*   `moveCount`: Number of active path connection commits.
*   `hintCount`: Number of times hint has been requested in the current session.
*   `isCompleted`: Level completion flag.
*   `isRestartDialogActive`: Boolean flag indicating if restart confirmation is open.

---

## LocalStorage Schema
```typescript
interface ProgressStore {
  version: string; // "v1"
  completedLevels: Record<string, {
    bestMoves: number;
    hintsUsed: number;
  }>;
  activeLevelId: string;
  activePaths: Record<string, GridPosition[]>; // Session save for unfinished level
  preferences: {
    theme: 'light' | 'dark';
    reducedMotion: boolean;
  };
}
```
All read/write operations pass through validation to prevent app crashes from corrupt data.
