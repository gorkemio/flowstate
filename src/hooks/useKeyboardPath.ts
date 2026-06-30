import { useState } from "react";
import { GridPosition, Level } from "../game/types";
import { getEndpointAt } from "../game/pathRules";
import { isSamePos } from "../game/levelValidator";

interface UseKeyboardPathProps {
  level: Level;
  paths: Record<string, GridPosition[]>;
  isCompleted: boolean;
  startDrawing: (pairId: string, pos: GridPosition) => void;
  extendDrawing: (pairId: string, pos: GridPosition) => void;
  commitDrawing: (pairId: string) => void;
  undo: () => void;
}

export function useKeyboardPath({
  level,
  paths,
  isCompleted,
  startDrawing,
  extendDrawing,
  commitDrawing,
  undo,
}: UseKeyboardPathProps) {
  const [focusCell, setFocusCell] = useState<GridPosition>({ row: 0, col: 0 });
  const [selectedPairId, setSelectedPairId] = useState<string | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isCompleted) return;

    // Undo keybinding (Cmd/Ctrl + Z)
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      undo();
      return;
    }

    const { size } = level;

    switch (e.key) {
      case "ArrowUp":
      case "ArrowDown":
      case "ArrowLeft":
      case "ArrowRight": {
        e.preventDefault();
        const nextCell = { ...focusCell };

        if (e.key === "ArrowUp") nextCell.row = Math.max(0, focusCell.row - 1);
        if (e.key === "ArrowDown") nextCell.row = Math.min(size - 1, focusCell.row + 1);
        if (e.key === "ArrowLeft") nextCell.col = Math.max(0, focusCell.col - 1);
        if (e.key === "ArrowRight") nextCell.col = Math.min(size - 1, focusCell.col + 1);

        if (isSamePos(nextCell, focusCell)) break;

        if (selectedPairId) {
          // Drawing mode: extend path
          extendDrawing(selectedPairId, nextCell);
          // Move focus coordinate
          setFocusCell(nextCell);
        } else {
          // Navigation mode: just move focus cell
          setFocusCell(nextCell);
        }
        break;
      }

      case "Enter":
      case " ": {
        e.preventDefault();
        if (selectedPairId) {
          // Commit current drawing
          commitDrawing(selectedPairId);
          setSelectedPairId(null);
        } else {
          // Start drawing mode
          const ep = getEndpointAt(focusCell, level.endpoints);
          let pairId: string | null = null;

          if (ep) {
            pairId = ep.pairId;
          } else {
            // Check if it's the tip of any active path
            for (const [pId, path] of Object.entries(paths)) {
              if (path.length > 0 && isSamePos(path[path.length - 1], focusCell)) {
                pairId = pId;
                break;
              }
            }
          }

          if (pairId) {
            setSelectedPairId(pairId);
            startDrawing(pairId, focusCell);
          }
        }
        break;
      }

      case "Escape":
      case "Backspace": {
        e.preventDefault();
        if (selectedPairId) {
          // Cancel drawing and commit (which cleans up 1-length paths)
          commitDrawing(selectedPairId);
          setSelectedPairId(null);
        }
        break;
      }

      default:
        break;
    }
  };

  return {
    focusCell,
    selectedPairId,
    setFocusCell,
    setSelectedPairId,
    handleKeyDown,
  };
}
