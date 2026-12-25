"use client";

import { StoryScene } from "@/components/game/boards/story-scene/story-scene";
import { LogicGameRunner, type LogicWorld } from "@/components/game/runners/logic-game-runner";
import { STORY_LEVELS } from "@/data/levels/story";
import { storyHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/story";

const world: LogicWorld<(typeof STORY_LEVELS)[number]> = {
  id: "story",
  levels: STORY_LEVELS,
  tuning,
  Scene: StoryScene,
  hints: storyHints,
  winTitle: "Ceritanya Sudah Urut!",
};

export function StoryWorld({ worldTitle }: { worldTitle: string }) {
  return <LogicGameRunner world={world} worldTitle={worldTitle} />;
}
