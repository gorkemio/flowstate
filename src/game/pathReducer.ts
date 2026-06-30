import { GameState, GameAction, Level, GridPosition } from "./types";
import { isSamePos } from "./levelValidator";
import { isValidExtension } from "./pathRules";
import { LEVELS } from "./levels";

/**
 * Checks if a specific path connects its two endpoints.
 */
export function isPathConnected(path: GridPosition[], level: Level, pairId: string): boolean {
  if (!path || path.length < 2) return false;
  const eps = level.endpoints.filter((ep) => ep.pairId === pairId);
  if (eps.length !== 2) return false;

  const startEp = eps[0].position;
  const endEp = eps[1].position;

  return (
    (isSamePos(path[0], startEp) && isSamePos(path[path.length - 1], endEp)) ||
    (isSamePos(path[0], endEp) && isSamePos(path[path.length - 1], startEp))
  );
}

/**
 * Checks if the entire level is completed according to connection and coverage requirements.
 */
export function checkLevelCompletion(
  paths: Record<string, GridPosition[]>,
  level: Level
): boolean {
  const pairIds = Array.from(new Set(level.endpoints.map((ep) => ep.pairId)));

  // 1. All pairs must be connected
  for (const pairId of pairIds) {
    const path = paths[pairId];
    if (!path || !isPathConnected(path, level, pairId)) {
      return false;
    }
  }

  // 2. Full coverage check if required
  if (level.requiresFullCoverage) {
    const totalCells = level.size * level.size;
    const occupied = new Set<string>();

    for (const path of Object.values(paths)) {
      for (const pos of path) {
        occupied.add(`${pos.row},${pos.col}`);
      }
    }

    if (occupied.size !== totalCells) {
      return false;
    }
  }

  return true;
}

/**
 * Helper to deep clone paths object.
 */
function clonePaths(paths: Record<string, GridPosition[]>): Record<string, GridPosition[]> {
  const clone: Record<string, GridPosition[]> = {};
  for (const [key, value] of Object.entries(paths)) {
    clone[key] = value.map((p) => ({ ...p }));
  }
  return clone;
}

export const initialGameState: GameState = {
  activeLevelId: LEVELS[0].id,
  paths: {},
  completedPaths: [],
  history: [],
  moveCount: 0,
  hintCount: 0,
  isCompleted: false,
  isRestartDialogActive: false,
};

/**
 * Game state Reducer.
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  const currentLevel = LEVELS.find((l) => l.id === state.activeLevelId) || LEVELS[0];

  switch (action.type) {
    case "LOAD_LEVEL": {
      const { levelId, savedPaths } = action.payload;
      const targetLevel = LEVELS.find((l) => l.id === levelId) || LEVELS[0];

      // Re-evaluate completed paths based on loaded paths
      const newPaths = savedPaths ? clonePaths(savedPaths) : {};
      const completed: string[] = [];
      const pairIds = Array.from(new Set(targetLevel.endpoints.map((ep) => ep.pairId)));

      for (const pairId of pairIds) {
        if (newPaths[pairId] && isPathConnected(newPaths[pairId], targetLevel, pairId)) {
          completed.push(pairId);
        }
      }

      const completedFlag = checkLevelCompletion(newPaths, targetLevel);

      return {
        activeLevelId: levelId,
        paths: newPaths,
        completedPaths: completed,
        history: [],
        moveCount: 0,
        hintCount: 0,
        isCompleted: completedFlag,
        isRestartDialogActive: false,
      };
    }

    case "START_PATH": {
      if (state.isCompleted) return state;

      const { pairId, startPos } = action.payload;

      // 1. Add current state to history before changes
      const historyCopy = [...state.history, clonePaths(state.paths)];

      // 2. Initialize path with start position
      const newPaths = clonePaths(state.paths);
      newPaths[pairId] = [startPos];

      // 3. Remove from completed
      const newCompleted = state.completedPaths.filter((id) => id !== pairId);

      return {
        ...state,
        paths: newPaths,
        completedPaths: newCompleted,
        history: historyCopy,
        isCompleted: false,
      };
    }

    case "EXTEND_PATH": {
      if (state.isCompleted) return state;

      const { pairId, position } = action.payload;
      const currentPath = state.paths[pairId] || [];
      if (currentPath.length === 0) return state;

      const extension = isValidExtension(position, pairId, currentLevel.endpoints, state.paths, currentLevel.size);
      if (!extension.valid) return state;

      const newPaths = clonePaths(state.paths);

      if (extension.isRetraction) {
        const index = extension.retractIndex ?? (currentPath.length - 2);
        newPaths[pairId] = currentPath.slice(0, index + 1);

        // Retraction breaks completion of this path if it was completed
        const newCompleted = state.completedPaths.filter((id) => id !== pairId);

        return {
          ...state,
          paths: newPaths,
          completedPaths: newCompleted,
        };
      } else {
        newPaths[pairId] = [...currentPath, position];

        // Check if path is now completed
        const isNowCompleted = isPathConnected(newPaths[pairId], currentLevel, pairId);
        let newCompleted = [...state.completedPaths];

        if (isNowCompleted && !newCompleted.includes(pairId)) {
          newCompleted.push(pairId);
        }

        return {
          ...state,
          paths: newPaths,
          completedPaths: newCompleted,
        };
      }
    }

    case "RETRACT_PATH": {
      if (state.isCompleted) return state;

      const { pairId, index } = action.payload;
      const currentPath = state.paths[pairId] || [];
      if (currentPath.length === 0 || index >= currentPath.length) return state;

      const newPaths = clonePaths(state.paths);
      newPaths[pairId] = currentPath.slice(0, index + 1);

      const newCompleted = state.completedPaths.filter((id) => id !== pairId);

      return {
        ...state,
        paths: newPaths,
        completedPaths: newCompleted,
      };
    }

    case "CLEAR_PATH": {
      if (state.isCompleted) return state;

      const { pairId } = action.payload;
      if (!state.paths[pairId]) return state;

      const historyCopy = [...state.history, clonePaths(state.paths)];
      const newPaths = clonePaths(state.paths);
      delete newPaths[pairId];

      const newCompleted = state.completedPaths.filter((id) => id !== pairId);

      return {
        ...state,
        paths: newPaths,
        completedPaths: newCompleted,
        history: historyCopy,
      };
    }

    case "COMMIT_PATH": {
      if (state.isCompleted) return state;

      const { pairId } = action.payload;
      const path = state.paths[pairId];
      if (!path) return state;

      // Check if it actually connects endpoints
      const connected = isPathConnected(path, currentLevel, pairId);
      const newCompleted = connected
        ? Array.from(new Set([...state.completedPaths, pairId]))
        : state.completedPaths.filter((id) => id !== pairId);

      // Clean up path if it's incomplete and only has 1 element
      const newPaths = clonePaths(state.paths);
      if (!connected && path.length === 1) {
        delete newPaths[pairId];
      }

      // Check level completion
      const completedFlag = checkLevelCompletion(newPaths, currentLevel);

      return {
        ...state,
        paths: newPaths,
        completedPaths: newCompleted,
        moveCount: state.moveCount + 1,
        isCompleted: completedFlag,
      };
    }

    case "UNDO": {
      if (state.history.length === 0) return state;

      const previousPaths = state.history[state.history.length - 1];
      const newHistory = state.history.slice(0, state.history.length - 1);

      // Recheck completed paths
      const completed: string[] = [];
      const pairIds = Array.from(new Set(currentLevel.endpoints.map((ep) => ep.pairId)));

      for (const pairId of pairIds) {
        if (previousPaths[pairId] && isPathConnected(previousPaths[pairId], currentLevel, pairId)) {
          completed.push(pairId);
        }
      }

      return {
        ...state,
        paths: previousPaths,
        completedPaths: completed,
        history: newHistory,
        moveCount: Math.max(0, state.moveCount - 1),
        isCompleted: false, // Undo always breaks final complete state if it was complete
      };
    }

    case "SHOW_RESTART_DIALOG": {
      return {
        ...state,
        isRestartDialogActive: true,
      };
    }

    case "HIDE_RESTART_DIALOG": {
      return {
        ...state,
        isRestartDialogActive: false,
      };
    }

    case "RESTART_LEVEL": {
      return {
        ...state,
        paths: {},
        completedPaths: [],
        history: [],
        moveCount: 0,
        isCompleted: false,
        isRestartDialogActive: false,
      };
    }

    default:
      return state;
  }
}
