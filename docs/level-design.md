# Level Design: Flow State

## Levels Data Types
We define strongly-typed coordinates, endpoints, and levels:

```typescript
export type GridPosition = {
  row: number;
  col: number;
};

export type FlowColorId =
  | "coral"
  | "amber"
  | "gold"
  | "emerald"
  | "cyan"
  | "blue"
  | "violet"
  | "rose";

export type Endpoint = {
  pairId: string;
  color: FlowColorId;
  position: GridPosition;
  label: string; // Accessible identifier (e.g. "A", "B", etc.)
};

export type Level = {
  id: string;
  packId: string;
  packName: string;
  index: number;
  title: string;
  size: number;
  requiresFullCoverage: boolean;
  endpoints: Endpoint[];
  solution: Record<string, GridPosition[]>; // Keyed by pairId, values are ordered path coordinates
  parMoves?: number;
};
```

---

## Packs Structure (18 Levels Total)

### Pack 1: "Settle In" (5x5 Grid)
*   **Aims:** Introduce game mechanics. Easy connections, straightforward paths, low pair counts (3-4 pairs).
*   **Levels:** 6 levels.

### Pack 2: "Find the Rhythm" (6x6 Grid)
*   **Aims:** Introduce simple blockades, narrow passages, and paths that require routing around existing endpoints. (4-5 pairs).
*   **Levels:** 6 levels.

### Pack 3: "Deep Focus" (7x7 Grid)
*   **Aims:** Complex, winding paths. Multiple deceptive start points that lead to blockages. High pair count (5-7 pairs) requiring 100% full coverage in some levels.
*   **Levels:** 6 levels.

---

## Automated Validation
Before starting the game, or as part of our Vitest suite, every level data configuration is verified:
1.  **Grid Boundaries:** Every endpoint and solution cell is within bounds `[0, size)`.
2.  **Uniqueness:** No two endpoints occupy the same grid cell.
3.  **Connected Endpoints:** Every solution path starts at one endpoint and ends at the matching endpoint.
4.  **Orthogonality:** Each step in the path is exactly 1 cell away horizontally or vertically (no diagonals).
5.  **Coverage:** If `requiresFullCoverage` is `true`, every cell in the grid must belong to exactly one path or endpoint.
6.  **No Intersection:** No cell is shared between paths of different pairIds.
