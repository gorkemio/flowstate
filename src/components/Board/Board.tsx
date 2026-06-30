import React from "react";
import styles from "./Board.module.css";
import { GridPosition, Level } from "../../game/types";
import { COLORS } from "../../game/constants";
import { isSamePos } from "../../game/levelValidator";
import { usePointerPath } from "../../hooks/usePointerPath";
import { useKeyboardPath } from "../../hooks/useKeyboardPath";

interface BoardProps {
  level: Level;
  paths: Record<string, GridPosition[]>;
  completedPaths: string[];
  isCompleted: boolean;
  hintCell: GridPosition | null;
  startDrawing: (pairId: string, pos: GridPosition) => void;
  extendDrawing: (pairId: string, pos: GridPosition) => void;
  commitDrawing: (pairId: string) => void;
  undo: () => void;
}

export function Board({
  level,
  paths,
  completedPaths,
  isCompleted,
  hintCell,
  startDrawing,
  extendDrawing,
  commitDrawing,
  undo,
}: BoardProps) {
  const { size, endpoints } = level;

  // Pointer drawing controller
  const pointerProps = usePointerPath({
    level,
    paths,
    isCompleted,
    startDrawing,
    extendDrawing,
    commitDrawing,
  });

  // Keyboard drawing controller
  const keyboardProps = useKeyboardPath({
    level,
    paths,
    isCompleted,
    startDrawing,
    extendDrawing,
    commitDrawing,
    undo,
  });

  // Map endpoints by key for fast cell rendering lookup
  const endpointsMap = React.useMemo(() => {
    const map = new Map<string, typeof endpoints[0]>();
    for (const ep of endpoints) {
      map.set(`${ep.position.row},${ep.position.col}`, ep);
    }
    return map;
  }, [endpoints]);

  // Render grid border cells
  const gridCells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isFocused = isSamePos(keyboardProps.focusCell, { row: r, col: c });
      const isHinted = hintCell && isSamePos(hintCell, { row: r, col: c });
      const cellKey = `${r},${c}`;
      const endpoint = endpointsMap.get(cellKey);

      let cellClassName = styles.cell;
      if (isFocused) cellClassName += ` ${styles.focused}`;
      if (isHinted) cellClassName += ` ${styles.hinted}`;

      gridCells.push(
        <div
          key={cellKey}
          className={cellClassName}
          style={{
            gridRow: r + 1,
            gridColumn: c + 1,
          }}
          onClick={() => {
            keyboardProps.setFocusCell({ row: r, col: c });
          }}
        >
          {/* Subtle grid background dot */}
          {!endpoint && <div className={styles.dot} />}
        </div>
      );
    }
  }

  // Generate SVG path string for drawing
  const renderPaths = () => {
    return Object.entries(paths).map(([pairId, pathCells]) => {
      if (pathCells.length < 2) return null;

      const ep = endpoints.find((e) => e.pairId === pairId);
      if (!ep) return null;

      const colorData = COLORS[ep.color];

      // Convert cells to svg path line points
      const d = pathCells
        .map((cell, idx) => {
          const x = cell.col + 0.5;
          const y = cell.row + 0.5;
          return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
        })
        .join(" ");

      const isCompletedPath = completedPaths.includes(pairId);

      return (
        <g key={pairId}>
          {/* Outer glow stroke */}
          <path
            d={d}
            fill="none"
            stroke={colorData.hex}
            strokeWidth="0.32"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={isCompletedPath ? "0.15" : "0.25"}
            className={styles.pathGlow}
          />
          {/* Main path stroke */}
          <path
            d={d}
            fill="none"
            stroke={colorData.hex}
            strokeWidth="0.26"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={styles.pathLine}
          />
        </g>
      );
    });
  };

  // Render SVG endpoints
  const renderEndpoints = () => {
    return endpoints.map((ep, idx) => {
      const { row, col } = ep.position;
      const colorData = COLORS[ep.color];
      const isHinted = hintCell && isSamePos(hintCell, ep.position);
      const isTipActive = keyboardProps.selectedPairId === ep.pairId && isSamePos(keyboardProps.focusCell, ep.position);

      return (
        <g
          key={`${ep.pairId}-${idx}`}
          className={`${styles.endpointGroup} ${isHinted ? styles.pulseGlow : ""}`}
        >
          {/* Endpoint Outer Ring for selection / active draw state */}
          {(isTipActive || isHinted) && (
            <circle
              cx={col + 0.5}
              cy={row + 0.5}
              r="0.36"
              fill="none"
              stroke={colorData.hex}
              strokeWidth="0.04"
              opacity="0.6"
            />
          )}

          {/* Core Endpoint Solid Circle */}
          <circle
            cx={col + 0.5}
            cy={row + 0.5}
            r="0.22"
            fill={colorData.hex}
            className={styles.endpointCircle}
          />

          {/* Accessible Character Identifier for Colorblind compatibility */}
          <text
            x={col + 0.5}
            y={row + 0.5}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="0.18"
            fontWeight="bold"
            fill="#ffffff"
            className={styles.endpointLabel}
          >
            {ep.label}
          </text>
        </g>
      );
    });
  };

  return (
    <div className={styles.boardWrapper}>
      <div
        className={styles.board}
        style={{
          gridTemplateRows: `repeat(${size}, 1fr)`,
          gridTemplateColumns: `repeat(${size}, 1fr)`,
        }}
        tabIndex={0}
        aria-label={`Flow grid Board of size ${size} by ${size}. Use arrow keys to navigate focus, press Space or Enter to start drawing, and drag pointer to connect endpoints.`}
        onKeyDown={keyboardProps.handleKeyDown}
        onPointerDown={pointerProps.handlePointerDown}
        onPointerMove={pointerProps.handlePointerMove}
        onPointerUp={pointerProps.handlePointerUp}
      >
        {/* HTML Grid Background cells */}
        {gridCells}

        {/* SVG Drawing Layer */}
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className={styles.svgLayer}
          pointerEvents="none"
        >
          {renderPaths()}
          {renderEndpoints()}
        </svg>
      </div>

      <div className={styles.instructions} aria-live="polite">
        {keyboardProps.selectedPairId ? (
          <p className={styles.helpText}>
            Drawing {COLORS[endpoints.find(e => e.pairId === keyboardProps.selectedPairId)!.color].label} (
            {endpoints.find(e => e.pairId === keyboardProps.selectedPairId)!.label}). Use Arrows to draw, Backspace/Esc to cancel.
          </p>
        ) : (
          <p className={styles.helpText}>
            Drag between points to connect. Or use Tab & Arrow keys.
          </p>
        )}
      </div>
    </div>
  );
}
export default Board;
