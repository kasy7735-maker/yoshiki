import type { PuyoColor } from "./types";

export const BOARD_WIDTH = 6;
export const BOARD_HEIGHT = 13;
export const VISIBLE_HEIGHT = 12;
export const SPAWN_COL = 2;
export const SPAWN_ROW = 1;

export const LOCK_DELAY_MS = 300;
export const CLEAR_ANIM_MS = 400;
export const LAND_ANIM_MS = 80;

export const FALL_INTERVAL: Record<number, number> = {
  1: 800, 2: 700, 3: 600, 4: 500, 5: 400,
  6: 300, 7: 250, 8: 200, 9: 150, 10: 100,
};

export const CHAIN_BONUS = [0, 0, 8, 16, 32, 64, 96, 128, 160, 192, 224];
export const COLOR_BONUS = [0, 0, 3, 6, 12];

export const COLORS: PuyoColor[] = ["red", "blue", "green", "yellow"];

// rotation → [rowDelta, colDelta] of sub relative to axis
// 0=up, 1=right, 2=down, 3=left
export const ROTATION_OFFSETS: [number, number][] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];
