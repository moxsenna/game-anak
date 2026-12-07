"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import {
  resolveBgmTrack,
  useGameAudioEngine,
  type GameAudioControls,
} from "@/hooks/use-game-audio";

const GameAudioContext = createContext<GameAudioControls | null>(null);

export function GameAudioProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const track = resolveBgmTrack(pathname);
  const audio = useGameAudioEngine(track);
  const { setBgmTrack } = audio;

  useEffect(() => {
    setBgmTrack(track);
  }, [setBgmTrack, track]);

  return (
    <GameAudioContext.Provider value={audio}>
      {children}
    </GameAudioContext.Provider>
  );
}

export function useGameAudio() {
  const audio = useContext(GameAudioContext);
  if (!audio) throw new Error("Game audio requires GameAudioProvider");
  return audio;
}
