import { BOARD_WIDTH, BOARD_HEIGHT, COLOR_BONUS } from "./constants";
import type { Board, PuyoColor } from "./types";

interface Group {
  color: PuyoColor;
  cells: [number, number][];
}

function findGroups(board: Board): Group[] {
  const visited = Array.from({ length: BOARD_HEIGHT }, () =>
    new Array<boolean>(BOARD_WIDTH).fill(false)
  );
  const groups: Group[] = [];
  const directions: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  for (let row = 0; row < BOARD_HEIGHT; row++) {
    for (let col = 0; col < BOARD_WIDTH; col++) {
      if (visited[row][col] || board[row][col] === null) continue;
      const color = board[row][col] as PuyoColor;
      const cells: [number, number][] = [];
      const queue: [number, number][] = [[row, col]];
      visited[row][col] = true;

      while (queue.length > 0) {
        const [r, c] = queue.shift()!;
        cells.push([r, c]);
        for (const [dr, dc] of directions) {
          const nr = r + dr;
          const nc = c + dc;
          if (
            nr >= 0 && nr < BOARD_HEIGHT &&
            nc >= 0 && nc < BOARD_WIDTH &&
            !visited[nr][nc] &&
            board[nr][nc] === color
          ) {
            visited[nr][nc] = true;
            queue.push([nr, nc]);
          }
        }
      }
      groups.push({ color, cells });
    }
  }
  return groups;
}

export interface ClearResult {
  clearedCells: [number, number][];
  clearedCount: number;
  colorCount: number;
  connectionBonus: number;
}

export function computeClearResult(board: Board): ClearResult | null {
  const groups = findGroups(board);
  const clearable = groups.filter((g) => g.cells.length >= 4);
  if (clearable.length === 0) return null;

  const colors = new Set(clearable.map((g) => g.color));
  const clearedCells = clearable.flatMap((g) => g.cells);

  let connectionBonus = 0;
  for (const g of clearable) {
    const n = g.cells.length;
    if (n === 4) connectionBonus += 0;
    else if (n === 5) connectionBonus += 2;
    else if (n === 6) connectionBonus += 3;
    else if (n === 7) connectionBonus += 4;
    else connectionBonus += 5 + n;
  }

  return {
    clearedCells,
    clearedCount: clearedCells.length,
    colorCount: colors.size,
    connectionBonus,
  };
}

export function applyClear(
  board: Board,
  cells: [number, number][]
): Board {
  const newBoard = board.map((row) => [...row]);
  for (const [r, c] of cells) {
    newBoard[r][c] = null;
  }
  return newBoard;
}
