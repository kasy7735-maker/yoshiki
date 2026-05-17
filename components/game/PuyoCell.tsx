"use client";

import { motion } from "framer-motion";
import type { CellAnimState, PuyoColor } from "@/lib/puyo/types";

export interface Connections {
  top: boolean;
  bottom: boolean;
  left: boolean;
  right: boolean;
}

function computeBorderRadius(c: Connections): string {
  const TL = c.top || c.left ? "6px" : "50%";
  const TR = c.top || c.right ? "6px" : "50%";
  const BL = c.bottom || c.left ? "6px" : "50%";
  const BR = c.bottom || c.right ? "6px" : "50%";
  return `${TL} ${TR} ${BR} ${BL}`;
}

const COLOR_CLASS: Record<PuyoColor, string> = {
  red: "puyo-red",
  blue: "puyo-blue",
  green: "puyo-green",
  yellow: "puyo-yellow",
  purple: "puyo-purple",
};

const HIGHLIGHT: Record<PuyoColor, string> = {
  red: "radial-gradient(circle at 35% 35%, #ff9999 0%, #FF4444 60%, #aa1111 100%)",
  blue: "radial-gradient(circle at 35% 35%, #aaccff 0%, #4488FF 60%, #1133bb 100%)",
  green: "radial-gradient(circle at 35% 35%, #aaffaa 0%, #44CC44 60%, #117711 100%)",
  yellow: "radial-gradient(circle at 35% 35%, #ffeeaa 0%, #FFCC00 60%, #aa8800 100%)",
  purple: "radial-gradient(circle at 35% 35%, #ddaaff 0%, #AA44FF 60%, #660099 100%)",
};

interface Props {
  color: PuyoColor;
  animState: CellAnimState;
  connections: Connections;
  size?: number;
}

export function PuyoCell({ color, animState, connections, size = 40 }: Props) {
  const borderRadius = computeBorderRadius(connections);

  const variants = {
    idle: { scale: 1, opacity: 1, filter: "brightness(1)" },
    landing: {
      scaleY: [1, 0.7, 1.2, 1],
      scaleX: [1, 1.15, 0.9, 1],
      transition: { duration: 0.08, times: [0, 0.3, 0.7, 1] },
    },
    clearing: {
      scale: [1, 1.3, 0],
      opacity: [1, 1, 0],
      filter: ["brightness(1)", "brightness(3)", "brightness(0)"],
      transition: { duration: 0.4, times: [0, 0.3, 1] },
    },
  };

  return (
    <motion.div
      className={`${COLOR_CLASS[color]} puyo-cell`}
      style={{
        width: size,
        height: size,
        borderRadius,
        background: HIGHLIGHT[color],
        cursor: "default",
      }}
      variants={variants}
      animate={animState}
      initial="idle"
    />
  );
}
