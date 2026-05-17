"use client";

interface Props {
  score: number;
  level: number;
  chainCount: number;
}

export function ScorePanel({ score, level, chainCount }: Props) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-3 min-w-[120px]"
      style={{ background: "var(--color-panel-bg)", border: "1px solid var(--color-board-line)" }}
    >
      <Stat label="SCORE" value={score.toLocaleString()} />
      <Stat label="LEVEL" value={String(level)} />
      <Stat label="CHAIN" value={chainCount >= 2 ? `${chainCount}×` : "-"} accent={chainCount >= 2} />
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-xs text-slate-400 tracking-widest font-sans">{label}</span>
      <span
        className={`text-xl font-bold font-mono tabular-nums ${
          accent ? "text-yellow-300" : "text-white"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
