import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import Board from "../components/Board/Board";
import { LEVELS } from "../game/levels";

describe("Board Rendering and Interactive Layout Tests", () => {
  it("renders Board grid cells based on level size", () => {
    const level = LEVELS[0]; // 5x5 grid
    const startDrawingMock = vi.fn();
    const extendDrawingMock = vi.fn();
    const commitDrawingMock = vi.fn();
    const undoMock = vi.fn();

    const { container } = render(
      <Board
        level={level}
        paths={{}}
        completedPaths={[]}
        isCompleted={false}
        hintCell={null}
        startDrawing={startDrawingMock}
        extendDrawing={extendDrawingMock}
        commitDrawing={commitDrawingMock}
        undo={undoMock}
      />
    );

    // Grid size 5x5 should produce 25 cell elements
    const cells = container.querySelectorAll("[class*='cell']");
    expect(cells.length).toBe(25);
  });

  it("applies hint cell classes correctly when hintCell matches coordinate", () => {
    const level = LEVELS[0]; // 5x5 grid
    const startDrawingMock = vi.fn();
    const extendDrawingMock = vi.fn();
    const commitDrawingMock = vi.fn();
    const undoMock = vi.fn();

    const { container } = render(
      <Board
        level={level}
        paths={{}}
        completedPaths={[]}
        isCompleted={false}
        hintCell={{ row: 1, col: 1 }}
        startDrawing={startDrawingMock}
        extendDrawing={extendDrawingMock}
        commitDrawing={commitDrawingMock}
        undo={undoMock}
      />
    );

    const cells = container.querySelectorAll("[class*='cell']");
    // Find the cell at row 1, col 1
    const targetCellIndex = 1 * level.size + 1; // row 1, col 1 is index 6
    const targetCell = cells[targetCellIndex];

    expect(targetCell.className).toContain("hinted");
  });
});
