export type PuyoColor = "red" | "blue" | "green" | "yellow" | "purple";
export type Cell = PuyoColor | null;
export type Board = Cell[][];
export type Rotation = 0 | 1 | 2 | 3;

export interface FallingPair {
  axisColor: PuyoColor;
  subColor: PuyoColor;
  axisRow: number;
  axisCol: number;
  rotation: Rotation;
}

export type CellAnimState = "idle" | "landing" | "clearing";

export type GamePhase =
  | "playing"
  | "locking"
  | "clearing"
  | "gameover"
  | "paused";

export interface GameState {
  board: Board;
  falling: FallingPair | null;
  nextPair: [PuyoColor, PuyoColor];
  nextNextPair: [PuyoColor, PuyoColor];
  score: number;
  level: number;
  clearedCount: number;
  chainCount: number;
  lastChainCount: number;
  phase: GamePhase;
  animStates: CellAnimState[][];
  clearedCells: [number, number][];
}

export type GameAction =
  | { type: "MOVE_LEFT" }
  | { type: "MOVE_RIGHT" }
  | { type: "ROTATE_CW" }
  | { type: "ROTATE_CCW" }
  | { type: "SOFT_DROP" }
  | { type: "HARD_DROP" }
  | { type: "TICK" }
  | { type: "ANIM_DONE"; phase: "landing" | "clearing" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "RESTART" };
