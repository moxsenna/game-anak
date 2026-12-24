import { TargetGameRunner } from "@/components/game/runners/target-game-runner";
import { TARGET_BEGINNER_LEVELS, TARGET_LEVELS } from "@/data/levels";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("target");
}

export default async function PlayTargetPage() {
  const game = await getPublishedGame("target");
  return <TargetGameRunner levels={TARGET_LEVELS} beginnerLevels={TARGET_BEGINNER_LEVELS} worldTitle={game.title} />;
}
