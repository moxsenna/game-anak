import { LogicGameRunner } from "@/components/game/runners/logic-game-runner";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("story");
}

export default async function PlayStoryPage() {
  const game = await getPublishedGame("story");
  return <LogicGameRunner mode="story" worldTitle={game.title} />;
}
