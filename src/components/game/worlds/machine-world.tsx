"use client";

import { MachineScene } from "@/components/game/boards/machine-scene/machine-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { MACHINE_LEVELS } from "@/data/challenges/machine";
import { challengeHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/machine";

const world: LogicWorld<(typeof MACHINE_LEVELS)[number]> = {
  id: "machine",
  levels: MACHINE_LEVELS,
  tuning,
  Scene: MachineScene,
  hints: challengeHints,
};

export function MachineWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
