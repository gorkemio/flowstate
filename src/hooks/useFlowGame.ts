import { useReducer, useEffect, useState, useRef } from "react";
import { gameReducer, initialGameState } from "../game/pathReducer";
import { GridPosition, Level } from "../game/types";
import { loadProgress, saveActiveSession, completeLevelProgress, savePreferences } from "../game/storage";
import { LEVELS } from "../game/levels";
import { isSamePos } from "../game/levelValidator";
import { useGameAudio } from "./useGameAudio";
import { audioEngine } from "../audio/audioEngine";

export function useFlowGame() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const [hintCell, setHintCell] = useState<GridPosition | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // References to track previous states for sound triggers without causing extra renders
  const prevPathsRef = useRef<Record<string, GridPosition[]>>({});
  const prevCompletedRef = useRef<string[]>([]);
  const prevIsCompletedRef = useRef<boolean>(false);

  const currentLevel: Level = LEVELS.find((l) => l.id === state.activeLevelId) || LEVELS[0];

  const { playSound } = useGameAudio(soundEnabled);

  // 1. Initial load from LocalStorage progress
  useEffect(() => {
    const store = loadProgress();
    setTheme(store.preferences.theme);
    setReducedMotion(store.preferences.reducedMotion);
    setSoundEnabled(store.preferences.soundEnabled);

    // Seed initial refs
    prevPathsRef.current = store.activePaths || {};
    prevCompletedRef.current = Object.keys(store.completedLevels || {}).filter(k => store.completedLevels[k]);
    prevIsCompletedRef.current = false;

    // Apply initial theme class
    document.documentElement.setAttribute("data-theme", store.preferences.theme);

    dispatch({
      type: "LOAD_LEVEL",
      payload: {
        levelId: store.activeLevelId,
        savedPaths: store.activePaths,
      },
    });
  }, []);

  // 2. Persist active paths session on change
  useEffect(() => {
    if (state.activeLevelId) {
      saveActiveSession(state.activeLevelId, state.paths);
    }
  }, [state.paths, state.activeLevelId]);

  // 3. Handle level completion persistence
  useEffect(() => {
    if (state.isCompleted) {
      completeLevelProgress(state.activeLevelId, state.moveCount, state.hintCount);
    }
  }, [state.isCompleted, state.activeLevelId, state.moveCount, state.hintCount]);

  // 4. Sound triggers side-effects listening to state transitions
  useEffect(() => {
    const prevPaths = prevPathsRef.current;
    const prevCompleted = prevCompletedRef.current;
    const prevIsCompleted = prevIsCompletedRef.current;

    // Determine if a new path segment was successfully added
    let segmentAdded = false;
    const currentKeys = Object.keys(state.paths);
    for (const key of currentKeys) {
      const curLen = state.paths[key]?.length || 0;
      const prevLen = prevPaths[key]?.length || 0;
      if (curLen > prevLen) {
        segmentAdded = true;
        break;
      }
    }

    const completedDiff = state.completedPaths.length > prevCompleted.length;
    const isGameWin = state.isCompleted && !prevIsCompleted;

    // Sync refs
    prevPathsRef.current = { ...state.paths };
    prevCompletedRef.current = [...state.completedPaths];
    prevIsCompletedRef.current = state.isCompleted;

    // Skip triggers on initial level load state
    const isInitialLoad = Object.keys(prevPaths).length === 0 && state.moveCount === 0;
    if (isInitialLoad) return;

    if (isGameWin) {
      playSound("win");
    } else if (completedDiff) {
      playSound("complete");
    } else if (segmentAdded) {
      playSound("trace");
    }
  }, [state.paths, state.completedPaths, state.isCompleted, playSound, state.moveCount]);

  // Theme management
  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    savePreferences({ theme: nextTheme, reducedMotion, soundEnabled });
  };

  const toggleReducedMotion = () => {
    const nextMotion = !reducedMotion;
    setReducedMotion(nextMotion);
    savePreferences({ theme, reducedMotion: nextMotion, soundEnabled });
  };

  const toggleSound = () => {
    const nextSound = !soundEnabled;
    setSoundEnabled(nextSound);
    savePreferences({ theme, reducedMotion, soundEnabled: nextSound });
    if (nextSound) {
      audioEngine.setMuted(false);
      audioEngine.play("hint"); // Soft plinking tone for confirmation chime
    }
  };

  const selectLevel = (levelId: string) => {
    const store = loadProgress();
    const isSaved = store.activeLevelId === levelId;
    dispatch({
      type: "LOAD_LEVEL",
      payload: {
        levelId,
        savedPaths: isSaved ? store.activePaths : undefined,
      },
    });
    setHintCell(null);
    playSound("next-level");
  };

  const startDrawing = (pairId: string, pos: GridPosition) => {
    dispatch({ type: "START_PATH", payload: { pairId, startPos: pos } });
  };

  const extendDrawing = (pairId: string, pos: GridPosition) => {
    dispatch({ type: "EXTEND_PATH", payload: { pairId, position: pos } });
  };

  const commitDrawing = (pairId: string) => {
    dispatch({ type: "COMMIT_PATH", payload: { pairId } });
  };

  const undo = () => {
    if (state.history.length > 0) {
      dispatch({ type: "UNDO" });
      setHintCell(null);
      playSound("undo");
    }
  };

  const showRestartDialog = () => {
    const hasProgress = Object.keys(state.paths).length > 0;
    if (hasProgress) {
      dispatch({ type: "SHOW_RESTART_DIALOG" });
    } else {
      dispatch({ type: "RESTART_LEVEL" });
    }
  };

  const hideRestartDialog = () => {
    dispatch({ type: "HIDE_RESTART_DIALOG" });
  };

  const restartLevel = () => {
    dispatch({ type: "RESTART_LEVEL" });
    setHintCell(null);
    playSound("restart");
  };

  /**
   * Generates a single visual cell hint matching the canonical solution.
   * Finds the first incomplete path, checks its drawn state, and reveals the next cell.
   */
  const getHint = () => {
    if (state.isCompleted) return;

    // Find the first endpoint pair that is not yet connected
    const pairIds = Array.from(new Set(currentLevel.endpoints.map((ep) => ep.pairId)));
    let targetPairId: string | null = null;

    for (const pairId of pairIds) {
      if (!state.completedPaths.includes(pairId)) {
        targetPairId = pairId;
        break;
      }
    }

    if (!targetPairId) return;

    const solPath = currentLevel.solution[targetPairId];
    if (!solPath || solPath.length === 0) return;

    const currentPath = state.paths[targetPairId] || [];

    let nextCell: GridPosition | null = null;

    if (currentPath.length === 0) {
      // Show starting endpoint of solution
      nextCell = solPath[0];
    } else {
      // Find the furthest point along the drawn path that matches the solution
      // Since players can draw from either end, let's match alignment:
      // If path matches solution from index 0:
      let forwardMatchCount = 0;
      for (let i = 0; i < currentPath.length; i++) {
        if (i < solPath.length && isSamePos(currentPath[i], solPath[i])) {
          forwardMatchCount++;
        } else {
          break;
        }
      }

      // If path matches solution from the end backwards:
      let backwardMatchCount = 0;
      const reversedSol = [...solPath].reverse();
      for (let i = 0; i < currentPath.length; i++) {
        if (i < reversedSol.length && isSamePos(currentPath[i], reversedSol[i])) {
          backwardMatchCount++;
        } else {
          break;
        }
      }

      if (forwardMatchCount > backwardMatchCount && forwardMatchCount < solPath.length) {
        nextCell = solPath[forwardMatchCount];
      } else if (backwardMatchCount > 0 && backwardMatchCount < reversedSol.length) {
        nextCell = reversedSol[backwardMatchCount];
      } else {
        // If player has drawn a completely different custom wrong path, just show the solution start/tip
        // or clear the wrong path. We will show the correct next step from the canonical start.
        nextCell = solPath[0];
      }
    }

    if (nextCell) {
      setHintCell(nextCell);
      // Log hint usage in state
      state.hintCount += 1;
      playSound("hint");
      // Auto clear hint indicator after 1.8 seconds
      setTimeout(() => {
        setHintCell(null);
      }, 1800);
    }
  };

  return {
    state,
    currentLevel,
    hintCell,
    theme,
    reducedMotion,
    soundEnabled,
    toggleTheme,
    toggleReducedMotion,
    toggleSound,
    selectLevel,
    startDrawing,
    extendDrawing,
    commitDrawing,
    undo,
    showRestartDialog,
    hideRestartDialog,
    restartLevel,
    getHint,
  };
}
export type FlowGameHook = ReturnType<typeof useFlowGame>;
