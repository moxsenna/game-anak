"use client";

import { DetectiveScene } from "@/components/game/boards/detective-scene/detective-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { DETECTIVE_LEVELS } from "@/data/challenges/detective";
import { challengeHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/detective";

const world: LogicWorld<(typeof DETECTIVE_LEVELS)[number]> = {
  id: "detective",
  levels: DETECTIVE_LEVELS,
  tuning,
  Scene: DetectiveScene,
  hints: challengeHints,
};

export function DetectiveWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
