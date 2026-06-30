import { describe, it, expect } from "vitest";
import { gameReducer, initialGameState } from "../game/pathReducer";
import { LEVELS } from "../game/levels";

describe("Game Reducer & Logic Validation", () => {
  const level1 = LEVELS[0]; // 5x5, 3 pairs (p1, p2, p3)

  it("should initialize or load a level", () => {
    let state = gameReducer(initialGameState, {
      type: "LOAD_LEVEL",
      payload: { levelId: level1.id },
    });

    expect(state.activeLevelId).toBe(level1.id);
    expect(state.paths).toEqual({});
    expect(state.isCompleted).toBe(false);
    expect(state.moveCount).toBe(0);
  });

  it("should start a path from an endpoint", () => {
    let state = gameReducer(initialGameState, {
      type: "LOAD_LEVEL",
      payload: { levelId: level1.id },
    });

    const ep1 = level1.endpoints[0]; // coral endpoint p1 at (0,0)
    state = gameReducer(state, {
      type: "START_PATH",
      payload: { pairId: ep1.pairId, startPos: ep1.position },
    });

    expect(state.paths[ep1.pairId]).toEqual([ep1.position]);
    expect(state.history.length).toBe(1);
  });

  it("should extend path orthoganally and retract on backward move", () => {
    let state = gameReducer(initialGameState, {
      type: "LOAD_LEVEL",
      payload: { levelId: level1.id },
    });

    const ep1 = level1.endpoints[0]; // coral at (0,0)
    state = gameReducer(state, {
      type: "START_PATH",
      payload: { pairId: ep1.pairId, startPos: ep1.position },
    });

    // Move to (1,0) - valid
    state = gameReducer(state, {
      type: "EXTEND_PATH",
      payload: { pairId: ep1.pairId, position: { row: 1, col: 0 } },
    });
    expect(state.paths[ep1.pairId]).toEqual([
      { row: 0, col: 0 },
      { row: 1, col: 0 },
    ]);

    // Move back to (0,0) - should trigger retraction
    state = gameReducer(state, {
      type: "EXTEND_PATH",
      payload: { pairId: ep1.pairId, position: { row: 0, col: 0 } },
    });
    expect(state.paths[ep1.pairId]).toEqual([{ row: 0, col: 0 }]);
  });

  it("should block non-orthogonal extensions and foreign endpoint overlaps", () => {
    let state = gameReducer(initialGameState, {
      type: "LOAD_LEVEL",
      payload: { levelId: level1.id },
    });

    const ep1 = level1.endpoints[0]; // p1 at (0,0)
    const ep2 = level1.endpoints[2]; // p2 at (0,1)

    state = gameReducer(state, {
      type: "START_PATH",
      payload: { pairId: ep1.pairId, startPos: ep1.position },
    });

    // Move diagonally to (1,1) - should be blocked (path remains [ (0,0) ])
    state = gameReducer(state, {
      type: "EXTEND_PATH",
      payload: { pairId: ep1.pairId, position: { row: 1, col: 1 } },
    });
    expect(state.paths[ep1.pairId]).toEqual([ep1.position]);

    // Move into another color's endpoint (0,1) - should be blocked
    state = gameReducer(state, {
      type: "EXTEND_PATH",
      payload: { pairId: ep1.pairId, position: ep2.position },
    });
    expect(state.paths[ep1.pairId]).toEqual([ep1.position]);
  });

  it("should commit path, handle undo, and restart level", () => {
    let state = gameReducer(initialGameState, {
      type: "LOAD_LEVEL",
      payload: { levelId: level1.id },
    });

    const ep1 = level1.endpoints[0]; // p1 at (0,0)
    state = gameReducer(state, {
      type: "START_PATH",
      payload: { pairId: ep1.pairId, startPos: ep1.position },
    });

    state = gameReducer(state, {
      type: "EXTEND_PATH",
      payload: { pairId: ep1.pairId, position: { row: 1, col: 0 } },
    });

    state = gameReducer(state, {
      type: "COMMIT_PATH",
      payload: { pairId: ep1.pairId },
    });

    expect(state.moveCount).toBe(1);

    // Undo should revert to start pos (pre-commit or pre-extend state history snapshots)
    state = gameReducer(state, { type: "UNDO" });
    expect(state.moveCount).toBe(0);

    // Restart should wipe board paths
    state = gameReducer(state, { type: "RESTART_LEVEL" });
    expect(state.paths).toEqual({});
    expect(state.moveCount).toBe(0);
  });
});
