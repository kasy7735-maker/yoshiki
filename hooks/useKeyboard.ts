"use client";

import { useEffect, type Dispatch } from "react";
import type { GameAction, GamePhase } from "@/lib/puyo/types";

export function useKeyboard(dispatch: Dispatch<GameAction>, phase: GamePhase) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", " "].includes(e.key)
      ) {
        e.preventDefault();
      }

      if (phase === "gameover") {
        if (e.key === "Enter" || e.key === " ") dispatch({ type: "RESTART" });
        return;
      }

      switch (e.key) {
        case "ArrowLeft":
          dispatch({ type: "MOVE_LEFT" });
          break;
        case "ArrowRight":
          dispatch({ type: "MOVE_RIGHT" });
          break;
        case "ArrowUp":
        case "x":
        case "X":
          dispatch({ type: "ROTATE_CW" });
          break;
        case "z":
        case "Z":
          dispatch({ type: "ROTATE_CCW" });
          break;
        case "ArrowDown":
          dispatch({ type: "SOFT_DROP" });
          break;
        case " ":
          dispatch({ type: "HARD_DROP" });
          break;
        case "Escape":
        case "p":
        case "P":
          dispatch({ type: phase === "paused" ? "RESUME" : "PAUSE" });
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch, phase]);
}
