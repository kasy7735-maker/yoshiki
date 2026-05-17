"use client";

import { useEffect, useRef, type Dispatch } from "react";
import { FALL_INTERVAL } from "@/lib/puyo/constants";
import type { GameAction, GameState } from "@/lib/puyo/types";

export function useGameLoop(state: GameState, dispatch: Dispatch<GameAction>) {
  const rafRef = useRef<number>(0);
  const lastTickTimeRef = useRef<number>(0);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  });

  useEffect(() => {
    const loop = (timestamp: number) => {
      const s = stateRef.current;
      if (s.phase === "playing") {
        const interval = FALL_INTERVAL[Math.min(s.level, 10)];
        if (lastTickTimeRef.current === 0) {
          lastTickTimeRef.current = timestamp;
        }
        if (timestamp - lastTickTimeRef.current >= interval) {
          lastTickTimeRef.current = timestamp;
          dispatch({ type: "TICK" });
        }
      } else {
        lastTickTimeRef.current = 0;
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [dispatch]);
}
