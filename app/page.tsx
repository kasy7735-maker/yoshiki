"use client";

import { useState, useEffect } from "react";
import { GameContainer } from "@/components/game/GameContainer";

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)] p-4">
        <h1 className="text-2xl font-bold text-white mb-4 tracking-widest">ぷよぷよ</h1>
        <div className="text-white/50">Loading...</div>
      </div>
    );
  }

  return <GameContainer />;
}
