import { LogicGameRunner } from "@/components/game/runners/logic-game-runner";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("sorting");
}

export default async function PlaySortingPage() {
  const game = await getPublishedGame("sorting");
  return <LogicGameRunner mode="sorting" worldTitle={game.title} />;
}
