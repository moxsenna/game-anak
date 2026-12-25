"use client";

import { ShapesScene } from "@/components/game/boards/shapes-scene/shapes-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { SHAPES_LEVELS } from "@/data/challenges/shapes";
import { challengeHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/shapes";

const world: LogicWorld<(typeof SHAPES_LEVELS)[number]> = {
  id: "shapes",
  levels: SHAPES_LEVELS,
  tuning,
  Scene: ShapesScene,
  hints: challengeHints,
};

export function ShapesWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
