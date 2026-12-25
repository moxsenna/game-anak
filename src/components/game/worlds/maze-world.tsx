"use client";

import { MazeScene } from "@/components/game/boards/maze-scene/maze-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { MAZE_LEVELS } from "@/data/levels/maze";
import { mazeHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/maze";

const world: LogicWorld<(typeof MAZE_LEVELS)[number]> = {
  id: "maze",
  levels: MAZE_LEVELS,
  tuning,
  Scene: MazeScene,
  hints: mazeHints,
  winTitle: "Kiko Sampai!",
};

export function MazeWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
