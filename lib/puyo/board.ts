import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  ROTATION_OFFSETS,
  SPAWN_COL,
  SPAWN_ROW,
  COLORS,
} from "./constants";
import type { Board, Cell, FallingPair, PuyoColor, Rotation } from "./types";

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    new Array<Cell>(BOARD_WIDTH).fill(null)
  );
}

export function randomColor(): PuyoColor {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export function randomPair(): [PuyoColor, PuyoColor] {
  return [randomColor(), randomColor()];
}

export function createFallingPair(
  axisColor: PuyoColor,
  subColor: PuyoColor
): FallingPair {
  return {
    axisColor,
    subColor,
    axisRow: SPAWN_ROW,
    axisCol: SPAWN_COL,
    rotation: 0,
  };
}

export function getSubPosition(pair: FallingPair): [number, number] {
  const [dr, dc] = ROTATION_OFFSETS[pair.rotation];
  return [pair.axisRow + dr, pair.axisCol + dc];
}

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_HEIGHT && col >= 0 && col < BOARD_WIDTH;
}

function isValidPosition(
  board: Board,
  axisRow: number,
  axisCol: number,
  rotation: Rotation
): boolean {
  const [dr, dc] = ROTATION_OFFSETS[rotation];
  const subRow = axisRow + dr;
  const subCol = axisCol + dc;
  return (
    inBounds(axisRow, axisCol) &&
    board[axisRow][axisCol] === null &&
    inBounds(subRow, subCol) &&
    board[subRow][subCol] === null
  );
}

export function tryMove(
  board: Board,
  pair: FallingPair,
  dr: number,
  dc: number
): FallingPair | null {
  const newRow = pair.axisRow + dr;
  const newCol = pair.axisCol + dc;
  if (isValidPosition(board, newRow, newCol, pair.rotation)) {
    return { ...pair, axisRow: newRow, axisCol: newCol };
  }
  return null;
}

export function tryRotate(
  board: Board,
  pair: FallingPair,
  direction: "cw" | "ccw"
): FallingPair | null {
  const delta = direction === "cw" ? 1 : 3;
  const newRotation = ((pair.rotation + delta) % 4) as Rotation;

  // 直接回転
  if (isValidPosition(board, pair.axisRow, pair.axisCol, newRotation)) {
    return { ...pair, rotation: newRotation };
  }
  // 壁蹴り右
  if (isValidPosition(board, pair.axisRow, pair.axisCol + 1, newRotation)) {
    return { ...pair, rotation: newRotation, axisCol: pair.axisCol + 1 };
  }
  // 壁蹴り左
  if (isValidPosition(board, pair.axisRow, pair.axisCol - 1, newRotation)) {
    return { ...pair, rotation: newRotation, axisCol: pair.axisCol - 1 };
  }
  return null;
}

export function hardDrop(board: Board, pair: FallingPair): FallingPair {
  let current = pair;
  while (true) {
    const next = tryMove(board, current, 1, 0);
    if (!next) break;
    current = next;
  }
  return current;
}

export function placePair(board: Board, pair: FallingPair): Board {
  const [subRow, subCol] = getSubPosition(pair);
  const newBoard = board.map((row) => [...row]);
  newBoard[pair.axisRow][pair.axisCol] = pair.axisColor;
  if (inBounds(subRow, subCol)) {
    newBoard[subRow][subCol] = pair.subColor;
  }
  return newBoard;
}

export function applyGravity(board: Board): Board {
  const newBoard = createEmptyBoard();
  for (let col = 0; col < BOARD_WIDTH; col++) {
    const column: Cell[] = [];
    for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
      if (board[row][col] !== null) column.push(board[row][col]);
    }
    for (let i = 0; i < column.length; i++) {
      newBoard[BOARD_HEIGHT - 1 - i][col] = column[i];
    }
  }
  return newBoard;
}

export function isGameOver(board: Board): boolean {
  // 隠し行（row 0）にぷよがあればゲームオーバー
  return board[0].some((cell) => cell !== null);
}

export function canSpawn(board: Board): boolean {
  const pair = createFallingPair("red", "red");
  return isValidPosition(board, pair.axisRow, pair.axisCol, pair.rotation);
}
