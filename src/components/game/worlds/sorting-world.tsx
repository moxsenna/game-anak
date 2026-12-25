"use client";

import { SortingScene } from "@/components/game/boards/sorting-scene/sorting-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { SORTING_LEVELS } from "@/data/levels/sorting";
import { sortingHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/sorting";

const world: LogicWorld<(typeof SORTING_LEVELS)[number]> = {
  id: "sorting",
  levels: SORTING_LEVELS,
  tuning,
  Scene: SortingScene,
  hints: sortingHints,
  winTitle: ({ mode }) => mode === "fix-wrong" ? "Gudang Sudah Rapi!" : "Semua Kartu Terpilah!",
};

export function SortingWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
