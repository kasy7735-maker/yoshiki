"use client";

import { forwardRef } from "react";
import type { Board as BoardType, CellAnimState, FallingPair } from "@/lib/puyo/types";
import { BOARD_WIDTH, VISIBLE_HEIGHT, ROTATION_OFFSETS } from "@/lib/puyo/constants";
import { PuyoCell, type Connections } from "./PuyoCell";

const CELL_SIZE = 40;

interface Props {
  board: BoardType;
  falling: FallingPair | null;
  animStates: CellAnimState[][];
}

function getConnections(
  board: BoardType,
  row: number,
  col: number
): Connections {
  const color = board[row][col];
  if (!color) return { top: false, bottom: false, left: false, right: false };
  // row index は全体ボード基準（隠し行含む）
  const visibleRow = row - 1; // 表示上の行（0始まり）
  return {
    top: visibleRow > 0 && board[row - 1]?.[col] === color,
    bottom: row + 1 < board.length && board[row + 1]?.[col] === color,
    left: col > 0 && board[row][col - 1] === color,
    right: col < BOARD_WIDTH - 1 && board[row][col + 1] === color,
  };
}

export const Board = forwardRef<HTMLDivElement, Props>(
  ({ board, falling, animStates }, ref) => {
    // 落下中ペアのセル座標
    const fallingCells: { row: number; col: number; colorIndex: 0 | 1 }[] = [];
    if (falling) {
      const [dr, dc] = ROTATION_OFFSETS[falling.rotation];
      fallingCells.push({ row: falling.axisRow, col: falling.axisCol, colorIndex: 0 });
      fallingCells.push({ row: falling.axisRow + dr, col: falling.axisCol + dc, colorIndex: 1 });
    }

    // 落下ペアのボード上での位置セット（描画用）
    const fallingSet = new Set(fallingCells.map((c) => `${c.row},${c.col}`));

    return (
      <div
        ref={ref}
        role="grid"
        aria-label="ぷよぷよボード"
        className="relative border-2 border-[var(--color-board-line)] rounded-lg overflow-hidden"
        style={{
          width: CELL_SIZE * BOARD_WIDTH,
          height: CELL_SIZE * VISIBLE_HEIGHT,
          background: "var(--color-board-bg)",
        }}
      >
        {/* グリッド線 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(to right, var(--color-board-line) 1px, transparent 1px),
              linear-gradient(to bottom, var(--color-board-line) 1px, transparent 1px)
            `,
            backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
            opacity: 0.3,
          }}
        />

        {/* 固定セル（row 1〜12 を表示）*/}
        {board.slice(1).map((row, visRow) =>
          row.map((cell, col) => {
            const boardRow = visRow + 1;
            const key = `${boardRow},${col}`;
            if (!cell || fallingSet.has(key)) return null;
            return (
              <div
                key={key}
                className="absolute"
                style={{
                  top: visRow * CELL_SIZE + 1,
                  left: col * CELL_SIZE + 1,
                  width: CELL_SIZE - 2,
                  height: CELL_SIZE - 2,
                }}
              >
                <PuyoCell
                  color={cell}
                  animState={animStates[boardRow][col]}
                  connections={getConnections(board, boardRow, col)}
                  size={CELL_SIZE - 2}
                />
              </div>
            );
          })
        )}

        {/* 落下中のペア */}
        {falling &&
          fallingCells.map(({ row, col, colorIndex }) => {
            const visRow = row - 1;
            if (visRow < 0) return null;
            const color = colorIndex === 0 ? falling.axisColor : falling.subColor;
            const connections: Connections = { top: false, bottom: false, left: false, right: false };
            return (
              <div
                key={`falling-${colorIndex}`}
                className="absolute"
                style={{
                  top: visRow * CELL_SIZE + 1,
                  left: col * CELL_SIZE + 1,
                  width: CELL_SIZE - 2,
                  height: CELL_SIZE - 2,
                  zIndex: 10,
                }}
              >
                <PuyoCell
                  color={color}
                  animState="idle"
                  connections={connections}
                  size={CELL_SIZE - 2}
                />
              </div>
            );
          })}
      </div>
    );
  }
);
Board.displayName = "Board";
