"use client";

import { StarsScene } from "@/components/game/boards/stars-scene/stars-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { STARS_LEVELS } from "@/data/challenges/stars";
import { challengeHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/stars";

const world: LogicWorld<(typeof STARS_LEVELS)[number]> = {
  id: "stars",
  levels: STARS_LEVELS,
  tuning,
  Scene: StarsScene,
  hints: challengeHints,
};

export function StarsWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
