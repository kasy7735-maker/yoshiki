"use client";

import { AnimatePresence, motion } from "framer-motion";

interface Props {
  chainCount: number;
}

const CHAIN_LABELS: Record<number, string> = {
  2: "DOUBLE!",
  3: "TRIPLE!",
  4: "QUADRUPLE!",
};

export function ChainPopup({ chainCount }: Props) {
  const label =
    chainCount >= 5
      ? `${chainCount} CHAIN!!`
      : chainCount >= 2
        ? `${chainCount} ${CHAIN_LABELS[chainCount] ?? "CHAIN!"}`
        : null;

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
      <AnimatePresence>
        {label && (
          <motion.div
            key={chainCount}
            initial={{ scale: 0.5, opacity: 0, y: 20 }}
            animate={{ scale: 1.1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -40 }}
            transition={{ duration: 0.25 }}
            className="text-center"
          >
            <span
              className="text-3xl font-black tracking-wider drop-shadow-lg"
              style={{
                color: "#FFCC00",
                textShadow: "0 0 20px #FFCC00, 0 2px 4px rgba(0,0,0,0.8)",
              }}
            >
              {label}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
