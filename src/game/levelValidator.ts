import { Level, GridPosition } from "./types";

/**
 * Checks if two positions are equal.
 */
export function isSamePos(p1: GridPosition, p2: GridPosition): boolean {
  return p1.row === p2.row && p1.col === p2.col;
}

/**
 * Checks if a position is within the grid boundaries.
 */
export function isWithinBounds(pos: GridPosition, size: number): boolean {
  return pos.row >= 0 && pos.row < size && pos.col >= 0 && pos.col < size;
}

/**
 * Validates a single Level configuration and its canonical solution.
 * Returns an error string if invalid, or null if valid.
 */
export function validateLevel(level: Level): string | null {
  const { size, endpoints, solution, requiresFullCoverage, id } = level;

  // 1. Grid size bounds
  if (size < 5 || size > 7) {
    return `[Level ${id}] Grid size must be between 5 and 7. Got ${size}.`;
  }

  // 2. Endpoint validation
  if (endpoints.length % 2 !== 0) {
    return `[Level ${id}] Endpoint count must be even. Got ${endpoints.length}.`;
  }

  const endpointPosSet = new Set<string>();
  const endpointPairs: Record<string, typeof endpoints> = {};

  for (const ep of endpoints) {
    // Check bounds
    if (!isWithinBounds(ep.position, size)) {
      return `[Level ${id}] Endpoint position (${ep.position.row}, ${ep.position.col}) is out of bounds for size ${size}.`;
    }

    // Check duplicate positions
    const key = `${ep.position.row},${ep.position.col}`;
    if (endpointPosSet.has(key)) {
      return `[Level ${id}] Multiple endpoints occupy cell (${ep.position.row}, ${ep.position.col}).`;
    }
    endpointPosSet.add(key);

    // Group by pairId
    if (!endpointPairs[ep.pairId]) {
      endpointPairs[ep.pairId] = [];
    }
    endpointPairs[ep.pairId].push(ep);
  }

  // Check that each pairId has exactly two matching endpoints
  for (const pairId of Object.keys(endpointPairs)) {
    const list = endpointPairs[pairId];
    if (list.length !== 2) {
      return `[Level ${id}] Pair ID "${pairId}" must have exactly 2 endpoints. Got ${list.length}.`;
    }
    if (list[0].color !== list[1].color) {
      return `[Level ${id}] Pair ID "${pairId}" endpoints have mismatched colors: ${list[0].color} vs ${list[1].color}.`;
    }
  }

  // 3. Solution path validation
  const solutionKeys = Object.keys(solution);
  const pairIds = Object.keys(endpointPairs);

  if (solutionKeys.length !== pairIds.length) {
    return `[Level ${id}] Solution key count (${solutionKeys.length}) does not match endpoint pair count (${pairIds.length}).`;
  }

  const occupiedCells = new Set<string>();

  for (const pairId of pairIds) {
    const path = solution[pairId];
    if (!path || path.length < 2) {
      return `[Level ${id}] Solution path for "${pairId}" must have at least 2 cells.`;
    }

    const eps = endpointPairs[pairId];

    // Check endpoints match solution start and end
    const startMatches = (isSamePos(path[0], eps[0].position) && isSamePos(path[path.length - 1], eps[1].position)) ||
                         (isSamePos(path[0], eps[1].position) && isSamePos(path[path.length - 1], eps[0].position));

    if (!startMatches) {
      return `[Level ${id}] Solution path for "${pairId}" does not connect the correct endpoints.`;
    }

    // Check orthogonality and uniqueness of path steps
    for (let i = 0; i < path.length; i++) {
      const pos = path[i];

      // Bounds
      if (!isWithinBounds(pos, size)) {
        return `[Level ${id}] Solution path cell at index ${i} for "${pairId}" is out of bounds: (${pos.row}, ${pos.col}).`;
      }

      // Check step orthogonality
      if (i > 0) {
        const prev = path[i - 1];
        const rowDiff = Math.abs(pos.row - prev.row);
        const colDiff = Math.abs(pos.col - prev.col);
        const isOrthogonal = (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
        if (!isOrthogonal) {
          return `[Level ${id}] Solution path cells at indices ${i-1} and ${i} for "${pairId}" are not orthogonal: (${prev.row}, ${prev.col}) to (${pos.row}, ${pos.col}).`;
        }
      }

      // Overlaps/Duplicate visits in solution
      const cellKey = `${pos.row},${pos.col}`;
      if (occupiedCells.has(cellKey)) {
        return `[Level ${id}] Solution path overlap at cell (${pos.row}, ${pos.col}).`;
      }
      occupiedCells.add(cellKey);
    }
  }

  // 4. Full coverage validation
  if (requiresFullCoverage) {
    const totalCells = size * size;
    if (occupiedCells.size !== totalCells) {
      return `[Level ${id}] Level requires full coverage but covers only ${occupiedCells.size}/${totalCells} cells.`;
    }
  }

  return null;
}
