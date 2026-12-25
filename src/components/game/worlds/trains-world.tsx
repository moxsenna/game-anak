"use client";

import { TrainsScene } from "@/components/game/boards/trains-scene/trains-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { TRAINS_LEVELS } from "@/data/challenges/trains";
import { challengeHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/trains";

const world: LogicWorld<(typeof TRAINS_LEVELS)[number]> = {
  id: "trains",
  levels: TRAINS_LEVELS,
  tuning,
  Scene: TrainsScene,
  hints: challengeHints,
};

export function TrainsWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
