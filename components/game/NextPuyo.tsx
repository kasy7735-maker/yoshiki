"use client";

import type { PuyoColor } from "@/lib/puyo/types";
import { PuyoCell } from "./PuyoCell";

interface Props {
  nextPair: [PuyoColor, PuyoColor];
  nextNextPair: [PuyoColor, PuyoColor];
}

const noConn = { top: false, bottom: false, left: false, right: false };

export function NextPuyo({ nextPair, nextNextPair }: Props) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-4"
      style={{ background: "var(--color-panel-bg)", border: "1px solid var(--color-board-line)" }}
    >
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs text-slate-400 tracking-widest mb-1">NEXT</span>
        <PairDisplay pair={nextPair} size={36} />
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs text-slate-500 tracking-widest mb-1">NEXT2</span>
        <PairDisplay pair={nextNextPair} size={28} />
      </div>
    </div>
  );
}

function PairDisplay({ pair, size }: { pair: [PuyoColor, PuyoColor]; size: number }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <PuyoCell color={pair[1]} animState="idle" connections={noConn} size={size} />
      <PuyoCell color={pair[0]} animState="idle" connections={noConn} size={size} />
    </div>
  );
}
