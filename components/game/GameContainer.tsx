"use client";

import { useReducer, useEffect, useRef } from "react";
import {
  createEmptyBoard,
  randomPair,
  createFallingPair,
  tryMove,
  tryRotate,
  hardDrop,
  placePair,
  applyGravity,
  canSpawn,
} from "@/lib/puyo/board";
import { computeClearResult, applyClear } from "@/lib/puyo/chain";
import { calcScore, calcLevel } from "@/lib/puyo/score";
import { LOCK_DELAY_MS, CLEAR_ANIM_MS, BOARD_HEIGHT, BOARD_WIDTH } from "@/lib/puyo/constants";
import type { GameState, GameAction, CellAnimState } from "@/lib/puyo/types";
import { useKeyboard } from "@/hooks/useKeyboard";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useTouchControls } from "@/hooks/useTouchControls";
import { Board } from "./Board";
import { ScorePanel } from "./ScorePanel";
import { NextPuyo } from "./NextPuyo";
import { ChainPopup } from "./ChainPopup";
import { GameOverlay } from "./GameOverlay";
import { MobileControls } from "./MobileControls";

function createEmptyAnimStates(): CellAnimState[][] {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    new Array<CellAnimState>(BOARD_WIDTH).fill("idle")
  );
}

function createInitialState(): GameState {
  const nextPair = randomPair();
  const nextNextPair = randomPair();
  return {
    board: createEmptyBoard(),
    falling: createFallingPair(nextPair[0], nextPair[1]),
    nextPair: randomPair(),
    nextNextPair: randomPair(),
    score: 0,
    level: 1,
    clearedCount: 0,
    chainCount: 0,
    lastChainCount: 0,
    phase: "playing",
    animStates: createEmptyAnimStates(),
    clearedCells: [],
  };
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "MOVE_LEFT": {
      if (!state.falling || state.phase !== "playing") return state;
      const moved = tryMove(state.board, state.falling, 0, -1);
      return moved ? { ...state, falling: moved } : state;
    }
    case "MOVE_RIGHT": {
      if (!state.falling || state.phase !== "playing") return state;
      const moved = tryMove(state.board, state.falling, 0, 1);
      return moved ? { ...state, falling: moved } : state;
    }
    case "ROTATE_CW": {
      if (!state.falling || state.phase !== "playing") return state;
      const rotated = tryRotate(state.board, state.falling, "cw");
      return rotated ? { ...state, falling: rotated } : state;
    }
    case "ROTATE_CCW": {
      if (!state.falling || state.phase !== "playing") return state;
      const rotated = tryRotate(state.board, state.falling, "ccw");
      return rotated ? { ...state, falling: rotated } : state;
    }
    case "SOFT_DROP": {
      if (!state.falling || state.phase !== "playing") return state;
      const moved = tryMove(state.board, state.falling, 1, 0);
      if (moved) return { ...state, falling: moved };
      return lockPair(state);
    }
    case "HARD_DROP": {
      if (!state.falling || state.phase !== "playing") return state;
      const dropped = hardDrop(state.board, state.falling);
      return lockPair({ ...state, falling: dropped });
    }
    case "TICK": {
      if (!state.falling || state.phase !== "playing") return state;
      const moved = tryMove(state.board, state.falling, 1, 0);
      if (moved) return { ...state, falling: moved };
      return lockPair(state);
    }
    case "ANIM_DONE": {
      if (action.phase === "landing") {
        return processAfterLock(state);
      }
      if (action.phase === "clearing") {
        return processAfterClear(state);
      }
      return state;
    }
    case "PAUSE":
      return state.phase === "playing" ? { ...state, phase: "paused" } : state;
    case "RESUME":
      return state.phase === "paused" ? { ...state, phase: "playing" } : state;
    case "RESTART":
      return createInitialState();
    default:
      return state;
  }
}

function lockPair(state: GameState): GameState {
  if (!state.falling) return state;
  const newBoard = placePair(state.board, state.falling);
  const animStates = createEmptyAnimStates();
  // landing アニメーションを着地セルに付与
  const [subRow, subCol] = [
    state.falling.axisRow + [-1, 0, 1, 0][state.falling.rotation],
    state.falling.axisCol + [0, 1, 0, -1][state.falling.rotation],
  ];
  if (state.falling.axisRow >= 0 && state.falling.axisRow < BOARD_HEIGHT) {
    animStates[state.falling.axisRow][state.falling.axisCol] = "landing";
  }
  if (subRow >= 0 && subRow < BOARD_HEIGHT) {
    animStates[subRow][subCol] = "landing";
  }
  return {
    ...state,
    board: newBoard,
    falling: null,
    animStates,
    phase: "locking",
  };
}

function processAfterLock(state: GameState): GameState {
  const clearResult = computeClearResult(state.board);
  if (clearResult) {
    const animStates = createEmptyAnimStates();
    for (const [r, c] of clearResult.clearedCells) {
      animStates[r][c] = "clearing";
    }
    return {
      ...state,
      phase: "clearing",
      animStates,
      clearedCells: clearResult.clearedCells,
      chainCount: state.chainCount + 1,
      lastChainCount: state.chainCount + 1,
    };
  }
  return spawnNext(state);
}

function processAfterClear(state: GameState): GameState {
  const result = computeClearResult(state.board);
  const scoreGain = result
    ? calcScore(
        result.clearedCount,
        state.chainCount,
        result.colorCount,
        result.connectionBonus
      )
    : 0;

  const clearedBoard = applyClear(state.board, state.clearedCells);
  const gravityBoard = applyGravity(clearedBoard);
  const newClearedCount = state.clearedCount + state.clearedCells.length;
  const newScore = state.score + scoreGain;
  const newLevel = calcLevel(newClearedCount);

  const nextClear = computeClearResult(gravityBoard);
  if (nextClear) {
    const animStates = createEmptyAnimStates();
    for (const [r, c] of nextClear.clearedCells) {
      animStates[r][c] = "clearing";
    }
    return {
      ...state,
      board: gravityBoard,
      score: newScore,
      level: newLevel,
      clearedCount: newClearedCount,
      chainCount: state.chainCount + 1,
      lastChainCount: state.chainCount + 1,
      phase: "clearing",
      animStates,
      clearedCells: nextClear.clearedCells,
    };
  }

  const nextState = {
    ...state,
    board: gravityBoard,
    score: newScore,
    level: newLevel,
    clearedCount: newClearedCount,
    phase: "playing" as const,
    animStates: createEmptyAnimStates(),
    clearedCells: [],
    chainCount: 0,
  };
  return spawnNext(nextState);
}

function spawnNext(state: GameState): GameState {
  if (!canSpawn(state.board)) {
    return { ...state, phase: "gameover", falling: null };
  }
  const newFalling = createFallingPair(state.nextPair[0], state.nextPair[1]);
  return {
    ...state,
    falling: newFalling,
    nextPair: state.nextNextPair,
    nextNextPair: randomPair(),
    phase: "playing",
    chainCount: 0,
  };
}

export function GameContainer() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const boardRef = useRef<HTMLDivElement>(null);

  useKeyboard(dispatch, state.phase);
  useGameLoop(state, dispatch);
  useTouchControls(boardRef, dispatch);

  // アニメーション完了タイマー
  useEffect(() => {
    if (state.phase === "locking") {
      const t = setTimeout(
        () => dispatch({ type: "ANIM_DONE", phase: "landing" }),
        LOCK_DELAY_MS
      );
      return () => clearTimeout(t);
    }
    if (state.phase === "clearing") {
      const t = setTimeout(
        () => dispatch({ type: "ANIM_DONE", phase: "clearing" }),
        CLEAR_ANIM_MS
      );
      return () => clearTimeout(t);
    }
  }, [state.phase, state.chainCount]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)] p-4">
      <h1 className="text-2xl font-bold text-white mb-4 tracking-widest">ぷよぷよ</h1>

      <div className="flex flex-col md:flex-row gap-4 items-start justify-center">
        {/* 左パネル: スコア + ネクスト */}
        <div className="flex flex-row md:flex-col gap-4 order-2 md:order-1">
          <ScorePanel
            score={state.score}
            level={state.level}
            chainCount={state.lastChainCount}
          />
          <NextPuyo
            nextPair={state.nextPair}
            nextNextPair={state.nextNextPair}
          />
        </div>

        {/* ゲームボード */}
        <div className="relative order-1 md:order-2">
          <Board
            ref={boardRef}
            board={state.board}
            falling={state.falling}
            animStates={state.animStates}
          />
          <ChainPopup chainCount={state.lastChainCount} />
          <GameOverlay
            phase={state.phase}
            score={state.score}
            onRestart={() => dispatch({ type: "RESTART" })}
            onResume={() => dispatch({ type: "RESUME" })}
          />
        </div>
      </div>

      {/* モバイルコントロール */}
      <MobileControls dispatch={dispatch} />
    </div>
  );
}
