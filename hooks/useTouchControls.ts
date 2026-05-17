"use client";

import { useEffect, type RefObject, type Dispatch } from "react";
import type { GameAction } from "@/lib/puyo/types";

export function useTouchControls(
  boardRef: RefObject<HTMLDivElement | null>,
  dispatch: Dispatch<GameAction>
) {
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let startTime = 0;

    const onTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTime = Date.now();
    };

    const onTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      const dt = Date.now() - startTime;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      const THRESHOLD = 30;
      const FLICK_TIME = 200;

      if (absDx < THRESHOLD && absDy < THRESHOLD) {
        const rect = el.getBoundingClientRect();
        const tapX = e.changedTouches[0].clientX - rect.left;
        dispatch({
          type: tapX < rect.width / 2 ? "ROTATE_CCW" : "ROTATE_CW",
        });
        return;
      }

      if (absDx > absDy) {
        dispatch({ type: dx > 0 ? "MOVE_RIGHT" : "MOVE_LEFT" });
      } else if (dy > 0) {
        dispatch({ type: dt < FLICK_TIME ? "HARD_DROP" : "SOFT_DROP" });
      }
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [boardRef, dispatch]);
}
