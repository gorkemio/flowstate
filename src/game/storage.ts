import { GridPosition } from "./types";

const PROGRESS_KEY = "flow-state:progress:v1";

export interface LevelProgress {
  bestMoves: number;
  hintsUsed: number;
}

export interface ProgressStore {
  version: string; // "v1"
  completedLevels: Record<string, LevelProgress>;
  activeLevelId: string;
  activePaths: Record<string, GridPosition[]>;
  preferences: {
    theme: "light" | "dark";
    reducedMotion: boolean;
    soundEnabled: boolean;
  };
}

const DEFAULT_PROGRESS: ProgressStore = {
  version: "v1",
  completedLevels: {},
  activeLevelId: "settle-in-1",
  activePaths: {},
  preferences: {
    theme: "dark",
    reducedMotion: false,
    soundEnabled: false,
  },
};

/**
 * Validates whether the loaded storage object is valid.
 */
function isValidProgress(obj: any): obj is ProgressStore {
  if (!obj || typeof obj !== "object") return false;
  if (obj.version !== "v1") return false;
  if (typeof obj.completedLevels !== "object") return false;
  if (typeof obj.activeLevelId !== "string") return false;
  if (typeof obj.activePaths !== "object") return false;
  if (typeof obj.preferences !== "object") return false;
  if (obj.preferences.theme !== "light" && obj.preferences.theme !== "dark") return false;
  
  // Safe migration for older profiles:
  if (typeof obj.preferences.soundEnabled !== "boolean") {
    obj.preferences.soundEnabled = false;
  }
  if (typeof obj.preferences.reducedMotion !== "boolean") {
    obj.preferences.reducedMotion = false;
  }
  return true;
}

/**
 * Loads progress from LocalStorage with schema validation and safe fallback.
 */
export function loadProgress(): ProgressStore {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;

    const parsed = JSON.parse(raw);
    if (isValidProgress(parsed)) {
      return parsed;
    }
    return DEFAULT_PROGRESS;
  } catch (e) {
    console.error("Failed to parse LocalStorage flow-state progress, falling back.", e);
    return DEFAULT_PROGRESS;
  }
}

/**
 * Saves progress store to LocalStorage.
 */
export function saveProgress(progress: ProgressStore): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error("Failed to save progress to LocalStorage", e);
  }
}

/**
 * Updates completed status for a specific level.
 */
export function completeLevelProgress(
  levelId: string,
  moves: number,
  hintsUsed: number
): void {
  const store = loadProgress();
  const current = store.completedLevels[levelId];

  if (!current) {
    store.completedLevels[levelId] = { bestMoves: moves, hintsUsed };
  } else {
    store.completedLevels[levelId] = {
      bestMoves: Math.min(current.bestMoves, moves),
      hintsUsed: current.hintsUsed + hintsUsed,
    };
  }

  saveProgress(store);
}

/**
 * Save active level paths session state.
 */
export function saveActiveSession(levelId: string, paths: Record<string, GridPosition[]>): void {
  const store = loadProgress();
  store.activeLevelId = levelId;
  store.activePaths = paths;
  saveProgress(store);
}

/**
 * Save preferences.
 */
export function savePreferences(preferences: ProgressStore["preferences"]): void {
  const store = loadProgress();
  store.preferences = preferences;
  saveProgress(store);
}
