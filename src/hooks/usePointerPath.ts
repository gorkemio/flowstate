import { useState, useRef } from "react";
import { GridPosition, Level } from "../game/types";
import { getEndpointAt } from "../game/pathRules";
import { isSamePos } from "../game/levelValidator";

interface UsePointerPathProps {
  level: Level;
  paths: Record<string, GridPosition[]>;
  isCompleted: boolean;
  startDrawing: (pairId: string, pos: GridPosition) => void;
  extendDrawing: (pairId: string, pos: GridPosition) => void;
  commitDrawing: (pairId: string) => void;
}

export function usePointerPath({
  level,
  paths,
  isCompleted,
  startDrawing,
  extendDrawing,
  commitDrawing,
}: UsePointerPathProps) {
  const [activePairId, setActivePairId] = useState<string | null>(null);
  const lastCellRef = useRef<GridPosition | null>(null);

  /**
   * Helper to compute grid row/col from screen coordinates relative to board rect.
   */
  const getCellFromCoords = (
    clientX: number,
    clientY: number,
    boardRect: DOMRect,
    gridSize: number
  ): GridPosition | null => {
    const x = clientX - boardRect.left;
    const y = clientY - boardRect.top;

    const cellWidth = boardRect.width / gridSize;
    const cellHeight = boardRect.height / gridSize;

    const col = Math.floor(x / cellWidth);
    const row = Math.floor(y / cellHeight);

    if (row >= 0 && row < gridSize && col >= 0 && col < gridSize) {
      return { row, col };
    }
    return null;
  };

  /**
   * Orthogonal interpolation between two cells to prevent skipping cells on fast drag.
   * Finds a simple grid Manhattan path connecting from -> to.
   */
  const interpolateCells = (from: GridPosition, to: GridPosition): GridPosition[] => {
    const path: GridPosition[] = [];
    let curr = { ...from };

    // Move row-wise first
    while (curr.row !== to.row) {
      curr.row += to.row > curr.row ? 1 : -1;
      path.push({ ...curr });
    }

    // Move col-wise next
    while (curr.col !== to.col) {
      curr.col += to.col > curr.col ? 1 : -1;
      path.push({ ...curr });
    }

    return path;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompleted) return;

    const board = e.currentTarget;
    const rect = board.getBoundingClientRect();
    const cell = getCellFromCoords(e.clientX, e.clientY, rect, level.size);

    if (!cell) return;

    // Check if cell is an endpoint or path end
    const ep = getEndpointAt(cell, level.endpoints);

    let pairId: string | null = null;
    let startPos = cell;

    if (ep) {
      pairId = ep.pairId;
    } else {
      // Check if it's the tip of any active path
      for (const [pId, path] of Object.entries(paths)) {
        if (path.length > 0 && isSamePos(path[path.length - 1], cell)) {
          pairId = pId;
          break;
        }
      }
    }

    if (pairId) {
      setActivePairId(pairId);
      lastCellRef.current = startPos;
      board.setPointerCapture(e.pointerId);

      // Start or re-start path drawing
      startDrawing(pairId, startPos);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePairId || !lastCellRef.current) return;

    const board = e.currentTarget;
    const rect = board.getBoundingClientRect();
    const cell = getCellFromCoords(e.clientX, e.clientY, rect, level.size);

    if (!cell) return;

    // Avoid triggering extension for same cell
    if (isSamePos(cell, lastCellRef.current)) return;

    // Check if cell distance is greater than 1, interpolate missing cells
    const rowDiff = Math.abs(cell.row - lastCellRef.current.row);
    const colDiff = Math.abs(cell.col - lastCellRef.current.col);

    if (rowDiff > 1 || colDiff > 1 || (rowDiff === 1 && colDiff === 1)) {
      // Draw intermediate steps
      const steps = interpolateCells(lastCellRef.current, cell);
      for (const step of steps) {
        extendDrawing(activePairId, step);
      }
    } else {
      // Single orthogonal step
      extendDrawing(activePairId, cell);
    }

    lastCellRef.current = cell;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePairId) return;

    const board = e.currentTarget;
    try {
      if (board.hasPointerCapture(e.pointerId)) {
        board.releasePointerCapture(e.pointerId);
      }
    } catch {
      // pointer capture might fail if already released
    }

    commitDrawing(activePairId);
    setActivePairId(null);
    lastCellRef.current = null;
  };

  return {
    activePairId,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
