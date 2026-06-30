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
  label: string; // Accessible text identifier (e.g. "A", "B", "C")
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
  solution: Record<string, GridPosition[]>; // canonical solution path coordinate arrays keyed by pairId
  parMoves?: number;
};

export type GameState = {
  activeLevelId: string;
  paths: Record<string, GridPosition[]>; // key: pairId, value: path cells (starts at one endpoint and goes up to current tip)
  completedPaths: string[]; // list of completed pairIds
  history: Record<string, GridPosition[]>[]; // stack of paths states for Undo
  moveCount: number;
  hintCount: number;
  isCompleted: boolean;
  isRestartDialogActive: boolean;
};

export type GameAction =
  | { type: "START_PATH"; payload: { pairId: string; startPos: GridPosition } }
  | { type: "EXTEND_PATH"; payload: { pairId: string; position: GridPosition } }
  | { type: "RETRACT_PATH"; payload: { pairId: string; index: number } }
  | { type: "CLEAR_PATH"; payload: { pairId: string } }
  | { type: "COMMIT_PATH"; payload: { pairId: string } }
  | { type: "UNDO" }
  | { type: "SHOW_RESTART_DIALOG" }
  | { type: "HIDE_RESTART_DIALOG" }
  | { type: "RESTART_LEVEL" }
  | { type: "LOAD_LEVEL"; payload: { levelId: string; savedPaths?: Record<string, GridPosition[]> } };
