"use client";

import { GardenScene } from "@/components/game/boards/garden-scene/garden-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { GARDEN_LEVELS } from "@/data/challenges/garden";
import { challengeHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/garden";

const world: LogicWorld<(typeof GARDEN_LEVELS)[number]> = {
  id: "garden",
  levels: GARDEN_LEVELS,
  tuning,
  Scene: GardenScene,
  hints: challengeHints,
  winTitle: "Kebunnya Segar Kembali!",
};

export function GardenWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
