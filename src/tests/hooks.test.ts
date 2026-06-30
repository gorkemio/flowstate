import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useFlowGame } from "../hooks/useFlowGame";

describe("useFlowGame Hook Integration Tests", () => {
  it("should initialize correctly with first level active", () => {
    const { result } = renderHook(() => useFlowGame());

    // Wait, useFlowGame parses LocalStorage on mount inside a useEffect.
    // In our test environment, we expect it to start with the default level.
    expect(result.current.currentLevel.id).toBe("settle-in-1");
    expect(result.current.state.isCompleted).toBe(false);
    expect(result.current.state.moveCount).toBe(0);
  });

  it("should handle start, extend, and commit drawing", () => {
    const { result } = renderHook(() => useFlowGame());

    const level = result.current.currentLevel;
    const ep1 = level.endpoints[0]; // coral at (0,0)

    act(() => {
      result.current.startDrawing(ep1.pairId, ep1.position);
    });
    expect(result.current.state.paths[ep1.pairId]).toEqual([ep1.position]);

    act(() => {
      result.current.extendDrawing(ep1.pairId, { row: 1, col: 0 });
    });
    expect(result.current.state.paths[ep1.pairId]).toEqual([
      { row: 0, col: 0 },
      { row: 1, col: 0 },
    ]);

    act(() => {
      result.current.commitDrawing(ep1.pairId);
    });
    expect(result.current.state.moveCount).toBe(1);
  });
});
