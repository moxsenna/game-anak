"use client";

import type { MazeLevel, SortingLevel, StoryLevel } from "@/data/logic-levels";
import type { ChallengePuzzle } from "@/lib/challenge-rules";
import { DetectiveScene } from "./detective-scene/detective-scene";
import { GardenScene } from "./garden-scene/garden-scene";
import { MachineScene } from "./machine-scene/machine-scene";
import { MazeScene } from "./maze-scene/maze-scene";
import type { SceneProps } from "./scene";
import { ShapesScene } from "./shapes-scene/shapes-scene";
import { SortingScene } from "./sorting-scene/sorting-scene";
import { StarsScene } from "./stars-scene/stars-scene";
import { StoryScene } from "./story-scene/story-scene";
import { TrainsScene } from "./trains-scene/trains-scene";

/** Picks the scene that goes with the level, for the component gallery. It loads every scene, so game pages use `game/worlds/`. */
export function LevelScene({ level, ...scene }: SceneProps<ChallengePuzzle | MazeLevel | SortingLevel | StoryLevel>) {
  if ("rows" in level) return <MazeScene level={level} {...scene} />;
  if ("cards" in level) return <SortingScene level={level} {...scene} />;
  if ("steps" in level) return <StoryScene level={level} {...scene} />;
  switch (level.kind) {
    case "detective": return <DetectiveScene level={level} {...scene} />;
    case "shapes": return <ShapesScene level={level} {...scene} />;
    case "machine": return <MachineScene level={level} {...scene} />;
    case "trains": return <TrainsScene level={level} {...scene} />;
    case "garden": return <GardenScene level={level} {...scene} />;
    case "stars": return <StarsScene level={level} {...scene} />;
  }
}
