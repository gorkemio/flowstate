import { GridPosition, Endpoint } from "./types";
import { isSamePos, isWithinBounds } from "./levelValidator";

/**
 * Checks if a position corresponds to an endpoint of the specified pairId.
 */
export function getEndpointAt(pos: GridPosition, endpoints: Endpoint[]): Endpoint | undefined {
  return endpoints.find((ep) => isSamePos(ep.position, pos));
}

/**
 * Check if the active path can be started at the given position.
 * Players can start drawing a path from either matching endpoint, or from the current end of an existing path.
 */
export function isValidStart(
  pos: GridPosition,
  pairId: string,
  endpoints: Endpoint[],
  currentPath: GridPosition[] | undefined
): boolean {
  // If no path yet, must start at one of the endpoints for this pair
  if (!currentPath || currentPath.length === 0) {
    const ep = getEndpointAt(pos, endpoints);
    return !!ep && ep.pairId === pairId;
  }

  // If path exists, we can start/continue from either endpoint of this pair
  // or the current tip of the path.
  const isEndpoint = endpoints.some((ep) => ep.pairId === pairId && isSamePos(ep.position, pos));
  const isTip = isSamePos(currentPath[currentPath.length - 1], pos);
  const isStart = isSamePos(currentPath[0], pos);

  return isEndpoint || isTip || isStart;
}

/**
 * Validates whether drawing can proceed from fromPos to toPos.
 * Checks bounds, orthogonality, and collision rules.
 */
export function isValidExtension(
  toPos: GridPosition,
  pairId: string,
  endpoints: Endpoint[],
  allPaths: Record<string, GridPosition[]>,
  size: number
): { valid: boolean; isRetraction: boolean; retractIndex?: number } {
  // 1. Boundary check
  if (!isWithinBounds(toPos, size)) {
    return { valid: false, isRetraction: false };
  }

  const currentPath = allPaths[pairId] || [];
  if (currentPath.length === 0) {
    return { valid: false, isRetraction: false };
  }

  const tip = currentPath[currentPath.length - 1];

  // 2. Orthogonality check
  const rowDiff = Math.abs(toPos.row - tip.row);
  const colDiff = Math.abs(toPos.col - tip.col);
  const isOrthogonal = (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
  if (!isOrthogonal) {
    return { valid: false, isRetraction: false };
  }

  // 3. Retraction check: if toPos is already in our own path
  const ownIndex = currentPath.findIndex((pos) => isSamePos(pos, toPos));
  if (ownIndex !== -1) {
    // If it's the second-to-last cell, it's a retraction of the last move
    if (ownIndex === currentPath.length - 2) {
      return { valid: true, isRetraction: true, retractIndex: ownIndex };
    }
    // Clicking or dragging onto any other part of our own path is either a larger retraction
    // or a self-intersection. Let's allow retraction back to that index!
    if (ownIndex < currentPath.length - 2) {
      return { valid: true, isRetraction: true, retractIndex: ownIndex };
    }
    return { valid: false, isRetraction: false };
  }

  // 4. Collision check with other endpoints
  const targetEp = getEndpointAt(toPos, endpoints);
  if (targetEp) {
    if (targetEp.pairId !== pairId) {
      // Cannot cross over an endpoint of another color
      return { valid: false, isRetraction: false };
    }
    // If it's our own endpoint:
    // If our path already connects the two endpoints, we can't extend further.
    // Check if the path starts at one endpoint and now reaches the other.
    const startEp = getEndpointAt(currentPath[0], endpoints);
    if (startEp && isSamePos(toPos, startEp.position)) {
      // Trying to connect back to the start endpoint (self-loop) is invalid
      return { valid: false, isRetraction: false };
    }
  }

  // 5. Collision check with other paths
  for (const [otherPairId, otherPath] of Object.entries(allPaths)) {
    if (otherPairId === pairId) continue;
    const isOccupied = otherPath.some((pos) => isSamePos(pos, toPos));
    if (isOccupied) {
      return { valid: false, isRetraction: false };
    }
  }

  return { valid: true, isRetraction: false };
}
