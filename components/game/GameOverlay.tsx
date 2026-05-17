"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { GamePhase } from "@/lib/puyo/types";

interface Props {
  phase: GamePhase;
  score: number;
  onRestart: () => void;
  onResume: () => void;
}

export function GameOverlay({ phase, score, onRestart, onResume }: Props) {
  return (
    <AnimatePresence>
      {phase === "gameover" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 flex flex-col items-center justify-center z-30 rounded-lg"
          style={{ background: "rgba(0,0,0,0.75)" }}
        >
          <motion.h2
            initial={{ scale: 0.5, y: -30 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
            className="text-4xl font-black text-white mb-2"
            style={{ textShadow: "0 0 20px #FF4444" }}
          >
            GAME OVER
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-yellow-300 font-mono mb-6"
          >
            {score.toLocaleString()} pts
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            onClick={onRestart}
            className="px-8 py-3 rounded-full font-bold text-lg text-white transition-transform hover:scale-105 active:scale-95"
            style={{ background: "linear-gradient(135deg, #FF4444, #AA44FF)" }}
          >
            PLAY AGAIN
          </motion.button>
          <p className="text-slate-400 text-sm mt-3">Press Enter or Space</p>
        </motion.div>
      )}

      {phase === "paused" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 flex flex-col items-center justify-center z-30 rounded-lg"
          style={{ background: "rgba(0,0,0,0.6)" }}
        >
          <h2 className="text-4xl font-black text-white mb-6">PAUSED</h2>
          <button
            onClick={onResume}
            className="px-8 py-3 rounded-full font-bold text-lg text-white transition-transform hover:scale-105 active:scale-95"
            style={{ background: "linear-gradient(135deg, #4488FF, #44CC44)" }}
          >
            RESUME
          </button>
          <p className="text-slate-400 text-sm mt-3">Press Esc or P</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
