import { LogicGameRunner } from "@/components/game/runners/logic-game-runner";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("maze");
}

export default async function PlayMazePage() {
  const game = await getPublishedGame("maze");
  return <LogicGameRunner mode="maze" worldTitle={game.title} />;
}
