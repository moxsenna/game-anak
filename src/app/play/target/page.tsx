import { TargetGameRunner } from "@/components/game/runners/target-game-runner";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("target");
}

export default async function PlayTargetPage() {
  const game = await getPublishedGame("target");
  return <TargetGameRunner worldTitle={game.title} />;
}
