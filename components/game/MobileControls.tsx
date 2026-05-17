"use client";

import type { Dispatch } from "react";
import type { GameAction } from "@/lib/puyo/types";

interface Props {
  dispatch: Dispatch<GameAction>;
}

export function MobileControls({ dispatch }: Props) {
  return (
    <div className="md:hidden mt-4 w-full max-w-xs">
      <div className="grid grid-cols-5 gap-2">
        <CtrlButton label="←" onPress={() => dispatch({ type: "MOVE_LEFT" })} />
        <CtrlButton label="↺" onPress={() => dispatch({ type: "ROTATE_CCW" })} />
        <CtrlButton label="↓↓" onPress={() => dispatch({ type: "HARD_DROP" })} accent />
        <CtrlButton label="↻" onPress={() => dispatch({ type: "ROTATE_CW" })} />
        <CtrlButton label="→" onPress={() => dispatch({ type: "MOVE_RIGHT" })} />
      </div>
      <div className="flex gap-2 mt-2 justify-center">
        <CtrlButton label="▼" onPress={() => dispatch({ type: "SOFT_DROP" })} wide />
        <CtrlButton label="⏸" onPress={() => dispatch({ type: "PAUSE" })} wide />
      </div>
    </div>
  );
}

interface BtnProps {
  label: string;
  onPress: () => void;
  accent?: boolean;
  wide?: boolean;
}

function CtrlButton({ label, onPress, accent, wide }: BtnProps) {
  return (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      className={`
        ${wide ? "flex-1" : ""}
        h-12 rounded-xl font-bold text-white text-lg
        transition-transform active:scale-90 select-none
      `}
      style={{
        background: accent
          ? "linear-gradient(135deg, #FF4444, #AA44FF)"
          : "var(--color-panel-bg)",
        border: "1px solid var(--color-board-line)",
        touchAction: "none",
      }}
    >
      {label}
    </button>
  );
}
